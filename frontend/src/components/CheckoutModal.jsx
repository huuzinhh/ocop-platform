import React, { useState } from 'react';
import {
  Modal, Form, Input, Radio, Button, Space, Typography,
  Divider, Card, Tag, message
} from 'antd';
import {
  ShopOutlined, CreditCardOutlined,
  TruckOutlined
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderApi } from '../api/orderApi';
import PaymentResultContent from './PaymentResultContent';

const { Title, Text } = Typography;
const { TextArea } = Input;

const CheckoutModal = ({ open, onClose, onOrderSuccess, onViewOrders }) => {
  const { currentUser } = useAuth();
  const { cart, fetchCart } = useCart();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [paying, setPaying] = useState(false);

  const handleClose = () => {
    form.resetFields();
    setCreatedOrder(null);
    onClose();
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const res = await orderApi.createOrder({
        recipientName: values.recipientName,
        recipientPhone: values.recipientPhone,
        shippingAddress: values.shippingAddress,
        note: values.note,
        paymentMethod: values.paymentMethod,
      });

      if (res && res.success && res.data) {
        setCreatedOrder(res.data);
        await fetchCart();
        if (onOrderSuccess) onOrderSuccess(res.data);

        if (values.paymentMethod === 'VNPAY') {
          message.loading({ content: 'Đang chuyển hướng sang cổng VNPay...', key: 'vnpay-redirect' });
          try {
            const vnpRes = await orderApi.createVnPayUrl(res.data.orderCode);
            if (vnpRes?.success && vnpRes.data?.paymentUrl) {
              window.location.href = vnpRes.data.paymentUrl;
              return;
            }
          } catch (vnpErr) {
            const vnpMsg = vnpErr.response?.data?.message || vnpErr.message || 'Không thể khởi tạo liên kết VNPay';
            message.error({ content: vnpMsg, key: 'vnpay-redirect' });
            return;
          }
        }

        message.success('Đặt hàng thành công! Mã đơn: ' + res.data.orderCode);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Đặt hàng thất bại';
      message.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVnPayPay = async () => {
    if (!createdOrder) return;
    setPaying(true);
    try {
      const res = await orderApi.createVnPayUrl(createdOrder.orderCode);
      if (res?.success && res.data?.paymentUrl) {
        window.location.href = res.data.paymentUrl;
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Không thể kết nối cổng VNPay';
      message.error(msg);
    } finally {
      setPaying(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      width={560}
      centered
      title={
        <Space>
          <ShopOutlined style={{ color: '#1b5e20', fontSize: 20 }} />
          <Title level={4} style={{ margin: 0, color: '#1b5e20' }}>
            {createdOrder ? 'Xác Nhận Đơn Hàng OCOP' : 'Đặt Hàng Đặc Sản OCOP'}
          </Title>
        </Space>
      }
    >
      {createdOrder ? (
        <PaymentResultContent
          orderCode={createdOrder.orderCode}
          trackingCode={createdOrder.trackingCode || 'GHTK-OCOP'}
          totalAmount={createdOrder.totalAmount}
          paymentMethod={createdOrder.paymentMethod}
          paymentStatus={createdOrder.paymentStatus}
          orderStatus={createdOrder.status}
          transactionRef={createdOrder.paymentTransactionRef}
          paying={paying}
          onPayNow={
            createdOrder.paymentMethod === 'VNPAY'
              ? handleVnPayPay
              : undefined
          }
          onViewOrders={onViewOrders}
          onClose={handleClose}
        />
      ) : (
        <Form
          form={form}
          onFinish={handleSubmit}
          layout="vertical"
          size="large"
          initialValues={{
            recipientName: currentUser?.fullName || '',
            recipientPhone: currentUser?.phone || '',
            paymentMethod: 'VNPAY',
          }}
        >
          {/* Tóm tắt giỏ hàng */}
          <Card size="small" style={{ background: '#f6ffed', borderColor: '#b7eb8f', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text>Số lượng sản phẩm:</Text>
              <Text strong>{cart.totalItems} món</Text>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text>Phí vận chuyển:</Text>
              <Tag color="green">Miễn phí</Tag>
            </div>
            <Divider style={{ margin: '8px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text strong style={{ fontSize: 16 }}>Tổng số tiền:</Text>
              <Text strong style={{ fontSize: 20, color: '#d32f2f' }}>
                {Number(cart.totalAmount || 0).toLocaleString('vi-VN')} đ
              </Text>
            </div>
          </Card>

          <Form.Item
            name="recipientName"
            label="Họ và tên người nhận"
            rules={[{ required: true, message: 'Vui lòng nhập tên người nhận' }]}
          >
            <Input placeholder="Ví dụ: Nguyễn Văn A" />
          </Form.Item>

          <Form.Item
            name="recipientPhone"
            label="Số điện thoại nhận hàng"
            rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
          >
            <Input placeholder="Ví dụ: 0912345678" />
          </Form.Item>

          <Form.Item
            name="shippingAddress"
            label="Địa chỉ nhận hàng chi tiết"
            rules={[{ required: true, message: 'Vui lòng nhập địa chỉ nhận hàng' }]}
          >
            <Input placeholder="Số nhà, ngõ/ngách, tên đường, Phường/Xã, Quận/Huyện, Tỉnh/TP" />
          </Form.Item>

          <Form.Item name="note" label="Ghi chú đơn hàng (tuỳ chọn)">
            <TextArea rows={2} placeholder="Yêu cầu đóng gói, thời gian giao hàng mong muốn..." />
          </Form.Item>

          <Form.Item
            name="paymentMethod"
            label="Phương thức thanh toán"
            rules={[{ required: true }]}
          >
            <Radio.Group style={{ width: '100%' }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Radio value="VNPAY">
                  <Space>
                    <CreditCardOutlined style={{ color: '#005baa' }} />
                    <b>Cổng thanh toán VNPay (Sandbox)</b>
                    <Tag color="geekblue">ATM / QR / Visa</Tag>
                  </Space>
                </Radio>
                <Radio value="COD">
                  <Space>
                    <TruckOutlined style={{ color: '#1b5e20' }} />
                    <b>Thanh toán khi nhận hàng (COD)</b>
                  </Space>
                </Radio>
              </Space>
            </Radio.Group>
          </Form.Item>

          <Form.Item style={{ marginTop: 20 }}>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={submitting}
              style={{ background: '#1b5e20', height: 48, fontWeight: 'bold', fontSize: 16 }}
            >
              Xác Nhận Đặt Hàng ({Number(cart.totalAmount || 0).toLocaleString('vi-VN')} đ)
            </Button>
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
};

export default CheckoutModal;
