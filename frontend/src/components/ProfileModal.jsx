import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Space, Typography, Divider, message } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, LockOutlined, ShopOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';

const { Title, Text } = Typography;

const ProfileModal = ({ open, onClose }) => {
  const { currentUser, updateCurrentUser, isProducer } = useAuth();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && currentUser) {
      form.setFieldsValue({
        username: currentUser.username || '',
        fullName: currentUser.fullName || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        producerName: currentUser.producerName || '',
        currentPassword: '',
        newPassword: '',
      });
    }
  }, [open, currentUser, form]);

  const handleSave = async (values) => {
    setSaving(true);
    try {
      const payload = {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        producerName: isProducer() ? values.producerName : undefined,
        currentPassword: values.currentPassword || undefined,
        newPassword: values.newPassword || undefined,
      };
      const res = await authApi.updateProfile(payload);
      if (res?.success && res?.data) {
        updateCurrentUser(res.data);
        message.success(res.message || 'Cập nhật thông tin cá nhân thành công!');
        onClose();
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Cập nhật thông tin thất bại';
      message.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={500}
      centered
      title={
        <Space>
          <UserOutlined style={{ color: '#1b5e20', fontSize: 20 }} />
          <Title level={4} style={{ margin: 0, color: '#1b5e20' }}>
            Chỉnh Sửa Thông Tin Cá Nhân
          </Title>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleSave} size="large">
        <Form.Item name="username" label="Tên đăng nhập">
          <Input prefix={<UserOutlined />} disabled />
        </Form.Item>

        <Form.Item
          name="fullName"
          label="Họ và tên"
          rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
        >
          <Input prefix={<UserOutlined />} placeholder="Nhập họ và tên" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Vui lòng nhập email' },
            { type: 'email', message: 'Email không đúng định dạng' },
          ]}
        >
          <Input prefix={<MailOutlined />} placeholder="example@gmail.com" />
        </Form.Item>

        <Form.Item name="phone" label="Số điện thoại">
          <Input prefix={<PhoneOutlined />} placeholder="Ví dụ: 0912345678" />
        </Form.Item>

        {isProducer() && (
          <Form.Item
            name="producerName"
            label="Tên cơ sở sản xuất / HTX"
            rules={[{ required: true, message: 'Vui lòng nhập tên cơ sở sản xuất' }]}
          >
            <Input prefix={<ShopOutlined />} placeholder="Ví dụ: HTX Chè Shan Tuyết Suối Giàng" />
          </Form.Item>
        )}

        <Divider style={{ margin: '12px 0' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Đổi mật khẩu (để trống nếu không đổi)
          </Text>
        </Divider>

        <Form.Item name="currentPassword" label="Mật khẩu hiện tại">
          <Input.Password prefix={<LockOutlined />} placeholder="Nhập mật khẩu hiện tại" />
        </Form.Item>

        <Form.Item
          name="newPassword"
          label="Mật khẩu mới"
          rules={[{ min: 6, message: 'Mật khẩu mới phải có ít nhất 6 ký tự' }]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Tối thiểu 6 ký tự" />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, marginTop: 16 }}>
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={onClose}>Hủy</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={saving}
              style={{ background: '#1b5e20', fontWeight: 'bold' }}
            >
              Lưu thay đổi
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ProfileModal;
