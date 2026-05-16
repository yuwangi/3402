import React from 'react';
import { Layout, Menu, Button } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Book, User, LogOut, Clock } from 'lucide-react';

const { Header, Content, Sider } = Layout;

const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = localStorage.getItem('isAdmin') === 'true';
  const username = localStorage.getItem('username');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const menuItems = [
    {
      key: '/books',
      icon: <Book size={18} />,
      label: '图书借阅',
    },
    {
      key: '/records',
      icon: <Clock size={18} />,
      label: '我的借阅与违规',
    },
  ];

  if (isAdmin) {
    menuItems.push({
      key: '/admin/users',
      icon: <User size={18} />,
      label: '用户管理',
    });
  }

  return (
    <Layout className="min-h-screen">
      <Sider width={250} theme="light" className="shadow-sm">
        <div className="flex items-center justify-center h-16 border-b border-gray-100">
          <Book className="text-blue-600 mr-2" />
          <span className="font-semibold text-lg text-gray-800">图书管理系统</span>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          style={{ height: 'calc(100% - 64px)', borderRight: 0 }}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          className="pt-4"
        />
      </Sider>
      <Layout>
        <Header className="bg-white px-6 flex justify-between items-center shadow-sm">
          <div className="text-gray-500 font-medium">
            首页 / {menuItems.find(m => m.key === location.pathname)?.label || ''}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">欢迎, <span className="font-semibold">{username}</span></span>
            <Button type="text" onClick={handleLogout} className="flex items-center gap-1 text-gray-500 hover:text-red-500">
              <LogOut size={16} /> 退出
            </Button>
          </div>
        </Header>
        <Content className="p-6 m-4 bg-white rounded-lg shadow-sm min-h-[280px]">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
