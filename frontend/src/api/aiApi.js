import axios from 'axios';

const AI_BASE_URL = 'http://localhost:8000';

const aiClient = axios.create({
  baseURL: AI_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const aiApi = {
  // 1. Lấy gợi ý cho người dùng (theo user_id, nếu chưa đăng nhập truyền -1)
  getUserRecommendations: async (userId = -1, limit = 6) => {
    try {
      const response = await aiClient.get(`/recommendations/user/${userId}?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.warn('[AI Service] Không thể kết nối tới AI Service (cổng 8000):', error.message);
      return null;
    }
  },

  // 2. Lấy gợi ý sản phẩm tương đồng nội dung / câu chuyện văn hóa
  getSimilarProducts: async (productId, limit = 4) => {
    try {
      const response = await aiClient.get(`/recommendations/product/${productId}?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.warn('[AI Service] Lỗi truy vấn sản phẩm tương đồng:', error.message);
      return null;
    }
  },

  // 3. Kiểm tra trạng thái AI Service
  checkHealth: async () => {
    try {
      const response = await aiClient.get('/health');
      return response.data;
    } catch (error) {
      return { status: 'DOWN', error: error.message };
    }
  }
};
