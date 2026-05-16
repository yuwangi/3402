import React, { useState } from 'react';
import { Card, Form, Input, Button, message, Typography } from 'antd';
import { User, Lock, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import request from '../utils/request';

const { Title, Text } = Typography;

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const res = await request.post('/auth/login', values);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username);
      localStorage.setItem('isAdmin', res.data.isAdmin.toString());
      message.success('登录成功');
      navigate('/books');
    } catch (error) {
      // Error is handled in interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <Card className="w-full max-w-md shadow-xl rounded-2xl border-0 overflow-hidden">
        <div className="text-center mb-8 pt-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
            <BookOpen className="text-blue-600 w-8 h-8" />
          </div>
          <Title level={2} className="!mb-1">图书管理系统</Title>
          <Text className="text-gray-500">登录以开始管理您的借阅</Text>
        </div>

        <Form
          name="login"
          onFinish={onFinish}
          layout="vertical"
          size="large"
          className="px-4 pb-4"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input prefix={<User className="text-gray-400 w-5 h-5" />} placeholder="用户名" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password prefix={<Lock className="text-gray-400 w-5 h-5" />} placeholder="密码" />
          </Form.Item>

          <Form.Item className="mt-8 mb-0">
            <Button type="primary" htmlType="submit" className="w-full h-12 text-lg rounded-xl" loading={loading}>
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Login;
