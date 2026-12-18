from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
import pandas as pd
import numpy as np
import re
import os
import uvicorn
from sqlalchemy import create_engine
from pyvi import ViTokenizer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neighbors import NearestNeighbors
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI(title="OCOP AI Recommendation Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Cấu hình kết nối PostgreSQL qua SQLAlchemy Engine
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_NAME = os.getenv("DB_NAME", "ocop_db_new")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "123456")

DATABASE_URI = f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
engine = create_engine(DATABASE_URI)

# Tải danh sách Stopwords tiếng Việt
def load_stopwords():
    stopword_path = os.path.join(os.path.dirname(__file__), 'vietnamese-stopwords.txt')
    if os.path.exists(stopword_path):
        with open(stopword_path, 'r', encoding='utf-8') as f:
            return set(f.read().splitlines())
    return set()

stopwords = load_stopwords()

# Tiền xử lý văn bản tiếng Việt
def preprocess_text(text: str, split: bool = False):
    if not text or not isinstance(text, str):
        return [] if split else ""
    tokenized = ViTokenizer.tokenize(text.lower())
    clean_text = re.sub(r'[^\w\s]', ' ', tokenized)
    tokens = [w for w in clean_text.split() if w and w not in stopwords]
    return tokens if split else ' '.join(tokens)

# Biến toàn cục lưu trữ trạng thái mô hình
user_item_matrix = None
products_df = None
tfidf_vectorizer = None
tfidf_matrix = None

def load_data_and_train():
    global user_item_matrix, products_df, tfidf_vectorizer, tfidf_matrix
    print("🔄 [AI Service] Đang tải dữ liệu từ PostgreSQL và huấn luyện mô hình...")
    
    # 1. Tải danh sách sản phẩm OCOP kèm câu chuyện văn hóa & vùng miền
    products_query = """
        SELECT 
            p.id, 
            p.name, 
            p.price, 
            p.thumbnail, 
            p.unit, 
            p.ocop_star_rating, 
            p.category_id,
            COALESCE(p.description, '') as description, 
            COALESCE(p.cultural_story, '') as cultural_story,
            COALESCE(c.name, '') as category_name,
            COALESCE(l.province, '') as province
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN producers pr ON p.producer_id = pr.id
        LEFT JOIN locations l ON pr.location_id = l.id
        ORDER BY p.id ASC;
    """
    products_df = pd.read_sql(products_query, engine)

    # 2. Tải tương tác người dùng: Đơn mua (trọng số 5) + Giỏ hàng (trọng số 3)
    interactions_query = """
        SELECT o.user_id as account_id, oi.product_id as item_id, 5 as interaction_type
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        WHERE o.user_id IS NOT NULL
        UNION ALL
        SELECT c.user_id as account_id, ci.product_id as item_id, 3 as interaction_type
        FROM carts c
        JOIN cart_items ci ON c.id = ci.cart_id
        WHERE c.user_id IS NOT NULL;
    """
    interactions_df = pd.read_sql(interactions_query, engine)

    # 3. Tạo ma trận User-Product cho Collaborative Filtering
    if not interactions_df.empty:
        grouped = interactions_df.groupby(['account_id', 'item_id'], as_index=False).agg({'interaction_type': 'sum'})
        user_item_matrix = grouped.pivot_table(index='account_id', columns='item_id', values='interaction_type', fill_value=0)
    else:
        user_item_matrix = pd.DataFrame()

    # 4. Huấn luyện Content-Based Model với TF-IDF trên Văn bản Tiếng Việt
    # Tăng trọng số từ khóa tên và danh mục bằng cách lặp lại
    products_df['processed_text'] = products_df.apply(
        lambda row: preprocess_text(
            f"{row['name']} {row['name']} {row['category_name']} {row['province']} {row['description']} {row['cultural_story']}"
        ),
        axis=1
    )

    tfidf_vectorizer = TfidfVectorizer(max_features=1000)
    tfidf_matrix = tfidf_vectorizer.fit_transform(products_df['processed_text'])

    print(f"✅ [AI Service] Huấn luyện hoàn tất! {len(products_df)} sản phẩm OCOP, {len(user_item_matrix)} người dùng.")

# Khởi tạo dữ liệu khi chạy ứng dụng
try:
    load_data_and_train()
except Exception as e:
    print(f"⚠️ [AI Service] Lỗi kết nối CSDL hoặc khởi động mô hình: {e}")

# Helper: Lấy danh sách sản phẩm OCOP nổi bật dự phòng (Cold-start Fallback)
def get_popular_ocop_products(limit=6, exclude_ids=None):
    if exclude_ids is None:
        exclude_ids = []
    
    df_sorted = products_df.sort_values(by=['ocop_star_rating', 'id'], ascending=[False, True])
    filtered = df_sorted[~df_sorted['id'].isin(exclude_ids)]
    top_items = filtered.head(limit).to_dict(orient='records')
    return top_items

# API 1: Gợi ý sản phẩm cho người dùng (Collaborative Filtering + Star Fallback)
@app.get("/recommendations/user/{user_id}")
def recommend_for_user(user_id: int, limit: int = 6):
    if products_df is None or products_df.empty:
        raise HTTPException(status_code=500, detail="Mô hình chưa được khởi tạo")

    # Người dùng chưa đăng nhập hoặc ma trận người dùng rỗng
    if user_id <= 0 or user_item_matrix is None or user_item_matrix.empty or user_id not in user_item_matrix.index:
        popular = get_popular_ocop_products(limit=limit)
        return {
            "strategy": "POPULAR_AND_RATING",
            "message": "Gợi ý các đặc sản OCOP 4-5 sao tiêu biểu dành cho bạn",
            "items": popular
        }

    try:
        # Huấn luyện KNN trên ma trận tương tác người dùng
        n_users = len(user_item_matrix)
        k = min(5, n_users)
        knn = NearestNeighbors(n_neighbors=k, metric='cosine', algorithm='auto')
        knn.fit(user_item_matrix)

        user_idx = user_item_matrix.index.get_loc(user_id)
        user_vector = user_item_matrix.iloc[user_idx, :].values.reshape(1, -1)
        distances, indices = knn.kneighbors(user_vector)

        similar_users = indices[0]
        similarity_weights = 1.0 / (distances[0] + 1e-5)

        weighted_scores = {}
        for idx, sim_user_idx in enumerate(similar_users):
            user_items = user_item_matrix.iloc[sim_user_idx]
            interacted_items = user_items[user_items > 0].index
            for item_id in interacted_items:
                weighted_scores[item_id] = weighted_scores.get(item_id, 0) + similarity_weights[idx]

        # Lọc bỏ các sản phẩm người dùng đã mua
        user_purchased = user_item_matrix.iloc[user_idx]
        unpurchased_items = {
            item_id: score for item_id, score in weighted_scores.items()
            if user_purchased.get(item_id, 0) == 0
        }

        # Sắp xếp theo điểm tương quan cao nhất
        sorted_item_ids = sorted(unpurchased_items, key=unpurchased_items.get, reverse=True)

        # Lấy thông tin chi tiết sản phẩm
        recommended_df = products_df[products_df['id'].isin(sorted_item_ids)]
        recommended_items = recommended_df.to_dict(orient='records')

        # Nếu danh sách ít hơn limit, bù thêm các đặc sản OCOP sao cao
        if len(recommended_items) < limit:
            exclude_ids = [item['id'] for item in recommended_items]
            supplement = get_popular_ocop_products(limit=limit - len(recommended_items), exclude_ids=exclude_ids)
            recommended_items.extend(supplement)

        return {
            "strategy": "COLLABORATIVE_FILTERING",
            "message": "Gợi ý cá nhân hóa dựa trên hành vi và sở thích của bạn",
            "items": recommended_items[:limit]
        }

    except Exception as e:
        print(f"Lỗi tính toán KNN: {e}")
        return {
            "strategy": "FALLBACK_RATING",
            "message": "Đặc sản OCOP hàng đầu dành cho bạn",
            "items": get_popular_ocop_products(limit=limit)
        }

# API 2: Gợi ý sản phẩm tương đồng nội dung / văn hóa OCOP (Hybrid Content-Based: TF-IDF + Category + Region)
@app.get("/recommendations/product/{product_id}")
def recommend_similar_products(product_id: int, limit: int = 6):
    if products_df is None or products_df.empty or tfidf_matrix is None:
        raise HTTPException(status_code=500, detail="Mô hình chưa được khởi tạo")

    matched_indices = products_df.index[products_df['id'] == product_id].tolist()
    if not matched_indices:
        raise HTTPException(status_code=404, detail=f"Không tìm thấy sản phẩm OCOP ID {product_id}")

    target_idx = matched_indices[0]
    target_item = products_df.iloc[target_idx]

    # 1. Tính độ tương đồng TF-IDF từ khóa (nguyên liệu, mô tả, câu chuyện văn hóa)
    target_vec = tfidf_matrix[target_idx]
    tfidf_sim = cosine_similarity(target_vec, tfidf_matrix).flatten()

    # 2. Tính điểm tổng hợp (Hybrid Score): TF-IDF (40%) + Cùng danh mục (35%) + Cùng tỉnh (25%)
    hybrid_scores = []
    for idx, row in products_df.iterrows():
        if idx == target_idx:
            hybrid_scores.append(-1.0)
            continue
        
        sim_score = float(tfidf_sim[idx]) * 0.40
        
        # Thưởng điểm nếu cùng danh mục ngành hàng
        if row['category_id'] == target_item['category_id']:
            sim_score += 0.35
            
        # Thưởng điểm nếu cùng tỉnh thành / xuất xứ địa lý
        if row['province'] and target_item['province'] and (row['province'] == target_item['province']):
            sim_score += 0.25

        hybrid_scores.append(sim_score)

    hybrid_scores = np.array(hybrid_scores)
    # Lấy top sản phẩm có điểm số cao nhất
    top_indices = hybrid_scores.argsort()[::-1][:limit]

    results = []
    for idx in top_indices:
        score = hybrid_scores[idx]
        if score <= 0:
            continue
        item = products_df.iloc[idx].to_dict()
        # Chuẩn hóa hiển thị phần trăm hợp lý (60% - 98%)
        item['similarity_score'] = round(min(0.98, max(0.50, float(score))), 2)
        results.append(item)

    return {
        "strategy": "CONTENT_BASED_TFIDF_HYBRID",
        "target_product_id": product_id,
        "target_product_name": target_item['name'],
        "items": results
    }

# API 3: Re-train endpoint khi có sản phẩm hoặc đơn hàng mới
@app.post("/train")
def trigger_training():
    try:
        load_data_and_train()
        return {"status": "SUCCESS", "message": "Huấn luyện lại mô hình gợi ý thành công!"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {
        "status": "UP",
        "service": "OCOP AI Recommendation Engine",
        "total_products": len(products_df) if products_df is not None else 0,
        "total_users": len(user_item_matrix) if user_item_matrix is not None else 0
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
