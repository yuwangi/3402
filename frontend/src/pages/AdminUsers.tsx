import React, { useEffect, useState } from 'react';
import { Table, Button, Tag, Card, Typography, Modal, Form, Input, Select, message, Space } from 'antd';
import { UserCog, Plus, Trash2, Edit } from 'lucide-react';
import request from '../utils/request';

const { Title } = Typography;
const { Option } = Select;

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await request.get('/admin/users');
      setUsers(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setEditingId(record.id);
    form.setFieldsValue({
      username: record.username,
      isAdmin: record.isAdmin ? '1' : '0',
      status: record.status.toString(),
    });
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '您确认要删除该用户吗？此操作不可恢复。',
      okText: '确认',
      cancelText: '取消',
      okType: 'danger',
      async onOk() {
        try {
          await request.delete(`/admin/users/${id}`);
          message.success('删除成功');
          fetchUsers();
        } catch (error) {
        }
      }
    });
  };

  const handleModalOk = () => {
    form.validateFields().then(async (values) => {
      const payload = {
        username: values.username,
        password: values.password || undefined,
        isAdmin: values.isAdmin === '1',
        status: parseInt(values.status, 10),
      };

      try {
        if (editingId) {
          await request.put(`/admin/users/${editingId}`, payload);
          message.success('修改成功');
        } else {
          await request.post('/admin/users', payload);
          message.success('添加成功');
        }
        setModalVisible(false);
        fetchUsers();
      } catch (error) {
      }
    });
  };

  const columns = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      render: (text: string) => <span className="font-semibold">{text}</span>,
    },
    {
      title: '角色',
      key: 'isAdmin',
      render: (_: any, record: any) => (
        record.isAdmin ? <Tag color="purple">管理员</Tag> : <Tag>普通用户</Tag>
      ),
    },
    {
      title: '违规次数',
      dataIndex: 'violationCount',
      key: 'violationCount',
      render: (val: number) => (
        <Tag color={val >= 3 ? 'red' : val > 0 ? 'orange' : 'green'}>
          {val} 次
        </Tag>
      ),
    },
    {
      title: '状态',
      key: 'status',
      render: (_: any, record: any) => (
        record.status === 1 ? <Tag color="success">正常</Tag> : <Tag color="error">停用</Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="text" className="text-blue-500 hover:text-blue-700" icon={<Edit size={16} />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button type="text" className="text-red-500 hover:text-red-700" icon={<Trash2 size={16} />} onClick={() => handleDelete(record.id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center mr-3">
            <UserCog className="text-purple-500 w-5 h-5" />
          </div>
          <div>
            <Title level={4} style={{ margin: 0 }}>用户管理</Title>
            <div className="text-gray-500 text-sm">管理系统用户及角色</div>
          </div>
        </div>
        <Button type="primary" icon={<Plus size={16} />} onClick={handleAdd} className="flex items-center rounded-lg">
          新增用户
        </Button>
      </div>

      <Card className="flex-1 overflow-hidden shadow-sm" bodyStyle={{ padding: 0 }}>
        <Table 
          columns={columns} 
          dataSource={users} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingId ? '编辑用户' : '新增用户'}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        destroyOnClose
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="输入用户名" />
          </Form.Item>
          
          <Form.Item
            name="password"
            label={editingId ? '密码 (留空则不修改)' : '密码'}
            rules={[{ required: !editingId, message: '请输入密码' }]}
          >
            <Input.Password placeholder="输入密码" />
          </Form.Item>

          <Form.Item
            name="isAdmin"
            label="角色"
            initialValue="0"
          >
            <Select>
              <Option value="0">普通用户</Option>
              <Option value="1">管理员</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            initialValue="1"
          >
            <Select>
              <Option value="1">正常</Option>
              <Option value="0">停用</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminUsers;
