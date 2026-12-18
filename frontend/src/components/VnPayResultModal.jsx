import React, { useState } from 'react';
import { Modal, Space, Typography, Spin, message } from 'antd';
import { ShopOutlined } from '@ant-design/icons';
import { orderApi } from '../api/orderApi';
import PaymentResultContent from './PaymentResultContent';

const { Title } = Typography;

const VnPayResultModal = ({ open, loading, result, onClose, onViewOrders }) => {
  const [retrying, setRetrying] = useState(false);

  const isSuccess = Boolean(result?.success);
  const order = result?.order;

  const handleRetryVnPay = async () => {
    const orderCode = result?.orderCode || order?.orderCode;
    if (!orderCode) return;
    setRetrying(true);
    try {
      const res = await orderApi.createVnPayUrl(orderCode);
      if (res?.success && res?.data?.paymentUrl) {
        window.location.href = res.data.paymentUrl;
      }
    } catch (err) {
      message.error(err.response?.data?.message || err.message || 'Không thể khởi tạo lại thanh toán VNPay');
    } finally {
      setRetrying(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={560}
      centered
      title={
        <Space>
          <ShopOutlined style={{ color: '#1b5e20', fontSize: 20 }} />
          <Title level={4} style={{ margin: 0, color: '#1b5e20' }}>
            Xác Nhận Đơn Hàng OCOP
          </Title>
        </Space>
      }
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px 0' }}>
          <Spin size="large" tip="Đang xác thực chữ ký giao dịch từ VNPay..." />
        </div>
      ) : (
        <PaymentResultContent
          orderCode={result?.orderCode || order?.orderCode}
          trackingCode={order?.trackingCode}
          totalAmount={result?.amount > 0 ? result.amount : order?.totalAmount}
          paymentMethod={order?.paymentMethod || 'VNPAY'}
          paymentStatus={order?.paymentStatus || (isSuccess ? 'SUCCESS' : 'FAILED')}
          orderStatus={order?.status}
          transactionRef={result?.transactionNo || order?.paymentTransactionRef}
          bankCode={result?.bankCode}
          responseCode={result?.responseCode}
          subtitleMessage={result?.message}
          isError={!isSuccess}
          paying={retrying}
          onPayNow={!isSuccess && result?.orderCode ? handleRetryVnPay : undefined}
          onViewOrders={onViewOrders}
          onClose={onClose}
        />
      )}
    </Modal>
  );
};

export default VnPayResultModal;
