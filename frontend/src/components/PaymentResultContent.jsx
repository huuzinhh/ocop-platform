import React from 'react';
import { Result, Card, Tag, Typography, Space, Button, Alert, Divider } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  CreditCardOutlined,
  ShoppingOutlined,
} from '@ant-design/icons';

const { Text } = Typography;

const PAYMENT_METHOD_LABELS = {
  VNPAY: 'Cổng thanh toán VNPay (Sandbox)',
  COD: 'Thanh toán khi nhận hàng (COD)',
};

const ORDER_STATUS_LABELS = {
  PENDING: { label: 'Chờ xác nhận', color: 'orange' },
  CONFIRMED: { label: 'Đã xác nhận', color: 'green' },
  SHIPPING: { label: 'Đang vận chuyển', color: 'blue' },
  DELIVERED: { label: 'Đã giao hàng', color: 'cyan' },
  CANCELLED: { label: 'Đã hủy', color: 'red' },
};

const PAYMENT_STATUS_LABELS = {
  SUCCESS: { label: 'Đã thanh toán', color: 'success' },
  PENDING: { label: 'Chờ thanh toán', color: 'orange' },
  FAILED: { label: 'Thanh toán thất bại', color: 'error' },
};

const PaymentResultContent = ({
  orderCode,
  trackingCode,
  totalAmount,
  paymentMethod,
  paymentStatus,
  orderStatus,
  transactionRef,
  bankCode,
  responseCode,
  subtitleMessage,
  isError = false,
  paying = false,
  onPayNow,
  onViewOrders,
  onClose,
}) => {
  const isPaid = paymentStatus === 'SUCCESS';
  const isCod = paymentMethod === 'COD';
  const isVnPay = paymentMethod === 'VNPAY';
  const isCompleted = isPaid || (isCod && !isError);

  const resultStatus = isError ? 'error' : isCompleted ? 'success' : 'info';

  const resultTitle = isError
    ? 'Thanh Toán Không Thành Công'
    : isPaid
    ? 'Thanh Toán & Xác Nhận Đơn Hàng Thành Công!'
    : isCod
    ? 'Đặt Hàng Thành Công!'
    : 'Đặt Hàng Thành Công — Chờ Thanh Toán';

  const defaultSubTitle = isPaid
    ? 'Giao dịch đã được xác nhận. Đơn hàng của bạn đang được chuẩn bị để giao đi.'
    : isCod
    ? 'Đơn hàng đã được ghi nhận. Bạn sẽ thanh toán tiền mặt khi nhận hàng.'
    : 'Vui lòng hoàn tất thanh toán qua cổng VNPay để đơn hàng được xác nhận tự động.';

  const cardTheme = isError
    ? { background: '#fff2f0', borderColor: '#ffccc7' }
    : isCompleted
    ? { background: '#f6ffed', borderColor: '#b7eb8f' }
    : { background: '#f0f7ff', borderColor: '#bae0ff' };

  const orderStatusInfo = ORDER_STATUS_LABELS[orderStatus] || {
    label: orderStatus || 'PENDING',
    color: 'default',
  };
  const paymentStatusInfo = PAYMENT_STATUS_LABELS[paymentStatus] || {
    label: paymentStatus || (isError ? 'Thất bại' : 'PENDING'),
    color: isError ? 'error' : 'orange',
  };

  return (
    <div>
      <Result
        status={resultStatus}
        icon={
          isError ? (
            <CloseCircleOutlined />
          ) : isCompleted ? (
            <CheckCircleOutlined />
          ) : (
            <ClockCircleOutlined />
          )
        }
        title={resultTitle}
        subTitle={subtitleMessage || defaultSubTitle}
        style={{ padding: '12px 0 8px' }}
      />

      {orderCode && (
        <Card
          size="small"
          style={{
            ...cardTheme,
            marginBottom: 16,
            borderRadius: 8,
          }}
        >
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text type="secondary">Mã đơn hàng</Text>
              <Tag color="green" style={{ fontSize: 13, fontWeight: 'bold', margin: 0 }}>
                {orderCode}
              </Tag>
            </div>

            {trackingCode && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text type="secondary">Mã vận đơn</Text>
                <Tag color="blue" style={{ margin: 0 }}>
                  {trackingCode}
                </Tag>
              </div>
            )}

            {paymentMethod && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text type="secondary">Phương thức</Text>
                <Text strong>{PAYMENT_METHOD_LABELS[paymentMethod] || paymentMethod}</Text>
              </div>
            )}

            {bankCode && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text type="secondary">Ngân hàng</Text>
                <Text strong>{bankCode}</Text>
              </div>
            )}

            {transactionRef && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text type="secondary">Mã giao dịch</Text>
                <Text code style={{ fontSize: 12 }}>
                  {transactionRef}
                </Text>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text type="secondary">Thanh toán</Text>
              <Tag color={paymentStatusInfo.color} style={{ margin: 0 }}>
                {paymentStatusInfo.label}
              </Tag>
            </div>

            {orderStatus && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text type="secondary">Trạng thái đơn</Text>
                <Tag color={orderStatusInfo.color} style={{ margin: 0 }}>
                  {orderStatusInfo.label}
                </Tag>
              </div>
            )}

            {responseCode && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text type="secondary">Mã phản hồi VNPay</Text>
                <Tag color={responseCode === '00' ? 'success' : 'error'} style={{ margin: 0 }}>
                  {responseCode}
                </Tag>
              </div>
            )}

            {Number(totalAmount) > 0 && (
              <>
                <Divider style={{ margin: '6px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <Text strong style={{ fontSize: 15 }}>Tổng thanh toán</Text>
                  <Text strong style={{ fontSize: 19, color: '#d32f2f' }}>
                    {Number(totalAmount).toLocaleString('vi-VN')} đ
                  </Text>
                </div>
              </>
            )}
          </Space>
        </Card>
      )}

      {!isPaid && isVnPay && onPayNow && (
        <div style={{ marginBottom: 14 }}>
          {!isError && (
            <Alert
              message="Chờ thanh toán qua cổng VNPay Sandbox"
              description="Nhấn nút bên dưới để chuyển hướng sang cổng thanh toán VNPay (ATM / QR / Visa)."
              type="info"
              showIcon
              style={{ marginBottom: 12 }}
            />
          )}
          <Button
            type="primary"
            size="large"
            block
            icon={<CreditCardOutlined />}
            loading={paying}
            onClick={onPayNow}
            style={{
              background: '#005baa',
              height: 44,
              fontWeight: 'bold',
            }}
          >
            {isError
              ? 'Thanh toán lại qua VNPay'
              : `Thanh toán qua VNPay${Number(totalAmount) > 0 ? ` (${Number(totalAmount).toLocaleString('vi-VN')} đ)` : ''}`}
          </Button>
        </div>
      )}

      <Space direction="vertical" size={8} style={{ width: '100%' }}>
        {onViewOrders && (
          <Button
            type="primary"
            size="large"
            block
            icon={<ShoppingOutlined />}
            style={{ background: '#1b5e20', height: 44, fontWeight: 'bold' }}
            onClick={() => {
              onClose();
              onViewOrders();
            }}
          >
            Xem đơn hàng của tôi
          </Button>
        )}
        <Button size="large" block onClick={onClose}>
          Tiếp tục mua sắm
        </Button>
      </Space>
    </div>
  );
};

export default PaymentResultContent;
