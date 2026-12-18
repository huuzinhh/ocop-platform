import React, { useState, useRef, useEffect } from 'react';
import { Button, Input, Tooltip, Tag, Spin } from 'antd';
import {
  Bot,
  Send,
  X,
  Trash2,
  User,
  Eye,
  Star,
  MapPin,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

// Mặc định gọi vào Webhook của n8n
const N8N_WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/ocop-ai-agent';

const QUICK_PROMPTS = [
  'Gợi ý đặc sản 5 sao',
  'Kể câu chuyện Chè Shan Tuyết',
  'Kiểm tra đơn hàng của tôi',
  'Mật ong bạc hà Mèo Vạc có gì đặc biệt?'
];

// Hàm bóc tách nội dung văn bản (hỗ trợ in đậm **...** và link [Tiêu đề](product:ID))
const renderRichText = (text, onViewProduct) => {
  if (!text) return null;

  // Tách link dạng [Tên sản phẩm](product:123)
  const linkRegex = /\[(.*?)\]\(product:(\d+)\)/g;
  const segments = [];
  let lastIdx = 0;
  let match;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      segments.push(text.substring(lastIdx, match.index));
    }
    const title = match[1];
    const pid = Number(match[2]);
    segments.push(
      <Button
        key={`link-${match.index}`}
        type="link"
        size="small"
        icon={<Eye className="w-3.5 h-3.5 inline" />}
        onClick={() => onViewProduct && onViewProduct(pid, { id: pid, name: title })}
        style={{
          padding: '0 4px',
          height: 'auto',
          fontWeight: 'bold',
          color: '#1b5e20',
          textDecoration: 'underline'
        }}
      >
        {title}
      </Button>
    );
    lastIdx = linkRegex.lastIndex;
  }

  if (lastIdx < text.length) {
    segments.push(text.substring(lastIdx));
  }

  // Xử lý in đậm **bold** trong từng segment chuỗi
  return segments.map((seg, i) => {
    if (typeof seg !== 'string') return seg;

    const boldParts = seg.split(/(\*\*.*?\*\*)/g);
    return boldParts.map((bPart, j) => {
      if (bPart.startsWith('**') && bPart.endsWith('**')) {
        return <strong key={`b-${i}-${j}`}>{bPart.slice(2, -2)}</strong>;
      }
      return bPart;
    });
  });
};

// Render card sản phẩm OCOP tương tác
const renderProductCard = (prod, key, onViewProduct) => {
  const prodId = Number(prod.id);
  const formattedPrice =
    typeof prod.price === 'number'
      ? prod.price.toLocaleString('vi-VN') + ' đ'
      : (prod.price || '').toString().includes('đ')
      ? prod.price
      : Number(prod.price)
      ? Number(prod.price).toLocaleString('vi-VN') + ' đ'
      : prod.price;

  return (
    <div
      key={`prod-${key}-${prod.id}`}
      onClick={() => onViewProduct && onViewProduct(prodId, prod)}
      className="my-2.5 p-3 bg-white rounded-xl border border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50/50 shadow-sm flex flex-col gap-1.5 cursor-pointer transition-all"
    >
      <div className="flex justify-between items-start gap-2">
        <div className="font-semibold text-[13px] text-emerald-900 leading-snug">
          {prod.name}
        </div>
        {prod.star && (
          <Tag
            color="gold"
            className="m-0 px-1.5 py-0 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
          >
            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
            {prod.star}
          </Tag>
        )}
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2 mt-0.5">
        <div className="flex items-center gap-1.5">
          {prod.province && (
            <Tag
              color="cyan"
              className="m-0 text-[10px] inline-flex items-center gap-1"
            >
              <MapPin className="w-2.5 h-2.5" />
              {prod.province}
            </Tag>
          )}
          <span className="text-red-700 font-bold text-[13px]">
            {formattedPrice}
            {prod.unit ? ` / ${prod.unit}` : ''}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewProduct && onViewProduct(prodId, prod);
          }}
          className="inline-flex items-center gap-1 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-[11px] font-semibold px-2.5 py-1 transition-colors cursor-pointer"
        >
          <Eye className="w-3 h-3" />
          Xem chi tiết
        </button>
      </div>
    </div>
  );
};

// Hàm phân tách và render toàn bộ nội dung tin nhắn bot
const renderBotMessage = (text, onViewProduct) => {
  if (!text) return null;

  // Regex nhận diện cấu trúc [PRODUCT_CARD:{...}] hoặc [PRODUCT:id=1|...]
  const pattern = /(\[PRODUCT_CARD:\{[\s\S]*?\}\]|\[PRODUCT:id=\d+[\s\S]*?\])/g;
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    if (!part) return null;

    // 1. Trường hợp là [PRODUCT_CARD:{...}]
    if (part.startsWith('[PRODUCT_CARD:') && part.endsWith(']')) {
      try {
        const jsonStr = part.slice(14, -1).trim();
        const prod = JSON.parse(jsonStr);
        return renderProductCard(prod, index, onViewProduct);
      } catch (err) {
        console.warn('Lỗi parse PRODUCT_CARD:', err);
      }
    }

    // 2. Trường hợp là [PRODUCT:id=1|name=...|price=...]
    if (part.startsWith('[PRODUCT:id=') && part.endsWith(']')) {
      try {
        const inner = part.slice(9, -1).trim();
        const prod = {};
        inner.split('|').forEach((pair) => {
          const [key, ...vals] = pair.split('=');
          if (key) prod[key.trim()] = vals.join('=').trim();
        });
        if (prod.id) {
          return renderProductCard(prod, index, onViewProduct);
        }
      } catch (err) {
        console.warn('Lỗi parse PRODUCT tag:', err);
      }
    }

    // 3. Văn bản thông thường
    return (
      <span key={`text-${index}`}>
        {renderRichText(part, onViewProduct)}
      </span>
    );
  });
};

const ChatBotWidget = ({ onViewProduct }) => {
  const { currentUser, isLoggedIn, isAdmin } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Xin chào! Tôi là Trợ lý AI của Sàn OCOP Việt Nam. Tôi có thể giúp bạn khám phá đặc sản vùng miền, tìm hiểu câu chuyện làng nghề hoặc tra cứu đơn hàng cá nhân. Bạn cần hỗ trợ gì hôm nay?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({});
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend) => {
    const text = (textToSend || inputValue).trim();
    if (!text || loading) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    // Lấy Token JWT nếu người dùng đã đăng nhập
    const token = localStorage.getItem('ocop_token') || '';
    const sessionId = currentUser?.id ? `user_${currentUser.id}` : 'guest_session';

    try {
      const response = await axios.post(
        N8N_WEBHOOK_URL,
        {
          message: text,
          jwtToken: token,
          sessionId: sessionId,
          userFullName: currentUser?.fullName || 'Khách'
        },
        {
          timeout: 90000,
          headers: { 'Content-Type': 'application/json' }
        }
      );

      let botReply = '';
      if (typeof response.data === 'string') {
        botReply = response.data;
      } else if (response.data?.reply) {
        botReply = response.data.reply;
      } else if (response.data?.output) {
        botReply = response.data.output;
      } else {
        botReply = JSON.stringify(response.data);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: botReply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err) {
      console.error('Lỗi kết nối n8n AI:', err);
      let errorHelp = 'Không thể kết nối đến Trợ lý AI (n8n Webhook).';
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errorHelp = '⏳ Trợ lý AI đang xử lý lượng dữ liệu lớn và phản hồi chậm hơn thường lệ. Bạn vui lòng thử bấm gửi lại hoặc đặt câu hỏi ngắn gọn hơn một chút nhé!';
      } else if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        errorHelp += '\n\n💡 Vui lòng đảm bảo container n8n đang chạy và webhook đã được kích hoạt tại: ' + N8N_WEBHOOK_URL;
      } else if (err.response?.status === 404) {
        errorHelp += '\n\n💡 Webhook chưa được kích hoạt hoặc URL không đúng.';
      } else {
        errorHelp += `\n(${err.message || 'Lỗi không xác định'})`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          isError: true,
          text: errorHelp,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: 'welcome_reset',
        sender: 'bot',
        text: 'Lịch sử trò chuyện đã được làm mới. Tôi có thể giúp gì tiếp theo cho bạn?',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Không hiển thị chatbot cho Admin (chỉ phục vụ khách hàng / người mua hàng)
  if (isAdmin && isAdmin()) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-[1050]">
      {/* KHUNG CỬA SỔ CHAT */}
      {isOpen && (
        <div className="w-[calc(100vw-24px)] sm:w-[400px] h-[560px] max-h-[82vh] bg-white rounded-2xl shadow-2xl border border-emerald-200 flex flex-col overflow-hidden">
          {/* HEADER */}
          <div className="px-4 py-3 bg-gradient-to-r from-emerald-900 to-emerald-800 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-300 text-emerald-950 flex items-center justify-center shadow-sm shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm flex items-center gap-1.5">
                  Trợ lý AI OCOP
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-300/20 text-amber-200 border border-amber-300/40">
                    <Sparkles className="w-2.5 h-2.5" />
                    Gemini RAG
                  </span>
                </div>
                <div className="text-[11px] text-emerald-100 flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  {isLoggedIn ? `Sẵn sàng (${currentUser?.fullName})` : 'Sẵn sàng (Khách)'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Tooltip title="Xóa lịch sử chat">
                <button
                  type="button"
                  aria-label="Xóa lịch sử chat"
                  onClick={handleClearHistory}
                  className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </Tooltip>
              <Tooltip title="Đóng cửa sổ">
                <button
                  type="button"
                  aria-label="Đóng cửa sổ"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          </div>

          {/* DANH SÁCH TIN NHẮN */}
          <div className="flex-1 p-3.5 overflow-y-auto bg-slate-50 flex flex-col gap-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 items-start ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'bot' && (
                  <div className="w-7 h-7 rounded-full bg-emerald-800 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className="max-w-[85%] flex flex-col gap-1">
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed whitespace-pre-wrap break-words shadow-xs ${
                      msg.sender === 'user'
                        ? 'bg-emerald-800 text-white rounded-br-sm'
                        : msg.isError
                        ? 'bg-red-50 text-red-700 border border-red-200 rounded-bl-sm'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                    }`}
                  >
                    {msg.sender === 'bot'
                      ? renderBotMessage(msg.text, onViewProduct)
                      : msg.text}
                    <div
                      className={`text-[10px] mt-1 text-right opacity-70 ${
                        msg.sender === 'user' ? 'text-emerald-100' : 'text-slate-400'
                      }`}
                    >
                      {msg.time}
                    </div>
                  </div>

                  {msg.sender === 'bot' && msg.id !== 'welcome' && !msg.isError && (
                    <div className="flex items-center gap-1.5 pl-1 text-[11px] text-slate-400">
                      <span>Hữu ích?</span>
                      <button
                        type="button"
                        aria-label="Hữu ích"
                        onClick={() => setFeedback((prev) => ({ ...prev, [msg.id]: 'up' }))}
                        className={`p-1 rounded hover:bg-emerald-50 transition-colors cursor-pointer ${
                          feedback[msg.id] === 'up' ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        aria-label="Chưa hữu ích"
                        onClick={() => setFeedback((prev) => ({ ...prev, [msg.id]: 'down' }))}
                        className={`p-1 rounded hover:bg-red-50 transition-colors cursor-pointer ${
                          feedback[msg.id] === 'down' ? 'text-red-600' : 'text-slate-400'
                        }`}
                      >
                        <ThumbsDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-amber-300 text-emerald-950 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-800 text-amber-300 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="px-3.5 py-2 bg-white rounded-2xl rounded-bl-sm border border-slate-200 flex items-center gap-2 text-xs text-slate-600 shadow-xs">
                  <Spin size="small" /> Đang tra cứu thông tin OCOP...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* GỢI Ý CÂU HỎI NHANH (XẾP DỌC, HIỂN THỊ KHI CHƯA BẮT ĐẦU CHAT) */}
          {messages.length === 1 && !loading && (
            <div className="px-3 py-2 bg-emerald-50/70 border-t border-emerald-100 flex flex-col gap-1.5">
              <span className="text-[11px] font-medium text-emerald-800/80">Gợi ý câu hỏi nhanh:</span>
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  disabled={loading}
                  className="w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-100 hover:border-emerald-300 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Ô NHẬP TIN NHẮN */}
          <div className="p-2.5 bg-white border-t border-slate-200 flex items-end gap-2">
            <Input.TextArea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Hỏi về đặc sản, câu chuyện OCOP, đơn hàng..."
              autoSize={{ minRows: 1, maxRows: 3 }}
              style={{ borderRadius: 10, fontSize: 13 }}
              disabled={loading}
            />
            <button
              type="button"
              aria-label="Gửi tin nhắn"
              onClick={() => handleSend()}
              disabled={loading || !inputValue.trim()}
              className="w-9 h-9 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-300 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="px-3 py-1 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-400 text-center">
            Nội dung do Trợ lý AI tạo ra • Thông tin mang tính tham khảo
          </div>
        </div>
      )}

      {/* NÚT BẤM MỞ CHATBOT */}
      {!isOpen && (
        <Tooltip title="Hỏi Trợ lý AI OCOP" placement="left">
          <button
            type="button"
            aria-label="Mở Trợ lý AI OCOP"
            onClick={() => setIsOpen(true)}
            className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-900 to-emerald-700 hover:from-emerald-950 hover:to-emerald-800 text-amber-300 border-2 border-amber-300 shadow-lg hover:shadow-xl flex items-center justify-center transition-all cursor-pointer"
          >
            <Bot className="w-7 h-7" />
          </button>
        </Tooltip>
      )}
    </div>
  );
};

export default ChatBotWidget;
