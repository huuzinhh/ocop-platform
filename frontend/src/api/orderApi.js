import axiosClient from './axiosClient';

export const orderApi = {
  createOrder: (orderData) => axiosClient.post('/api/v1/orders', orderData),
  getMyOrders: () => axiosClient.get('/api/v1/orders'),
  getAllOrders: () => axiosClient.get('/api/v1/orders/all'),
  getProducerOrders: () => axiosClient.get('/api/v1/orders/producer'),
  getOrderByCode: (orderCode) => axiosClient.get(`/api/v1/orders/${orderCode}`),
  createVnPayUrl: (orderCode) =>
    axiosClient.post('/api/v1/payments/vnpay/create', { orderCode }),
  verifyVnPayReturn: (queryString) =>
    axiosClient.get(`/api/v1/payments/vnpay/verify${queryString}`),
  updateStatus: (orderCode, status) =>
    axiosClient.put(`/api/v1/orders/${orderCode}/status`, { status }),
  createProduct: (productData) => axiosClient.post('/api/v1/products', productData),
};
