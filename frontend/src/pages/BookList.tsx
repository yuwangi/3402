import React, { useEffect, useState } from 'react';
import { Table, Button, message, Tag, Space, Card, Modal, Typography } from 'antd';
import { Book as BookIcon } from 'lucide-react';
import request from '../utils/request';

const { Title } = Typography;

const BookList: React.FC = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await request.get('/books');
      setBooks(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleBorrow = (book: any) => {
    Modal.confirm({
      title: '确认借阅',
      content: `您确认要借阅《${book.title}》吗？借阅期限为7天。`,
      okText: '确认',
      cancelText: '取消',
      async onOk() {
        setSubmitting(true);
        try {
          await request.post(`/books/${book.id}/borrow`);
          message.success('借阅成功');
          fetchBooks();
        } finally {
          setSubmitting(false);
        }
      }
    });
  };

  const columns = [
    {
      title: '书名',
      dataIndex: 'title',
      key: 'title',
      render: (text: string) => <span className="font-semibold text-gray-800">{text}</span>,
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
    },
    {
      title: '简介',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '库存状态',
      key: 'stock',
      render: (_: any, record: any) => (
        <Space>
          <Tag color={record.availableStock > 0 ? 'green' : 'red'}>
            可用: {record.availableStock}
          </Tag>
          <span className="text-gray-400 text-sm">/ 总计: {record.totalStock}</span>
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Button 
          type="primary" 
          disabled={record.availableStock <= 0}
          onClick={() => handleBorrow(record)}
          loading={submitting}
        >
          借阅
        </Button>
      ),
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mr-3">
          <BookIcon className="text-blue-500 w-5 h-5" />
        </div>
        <div>
          <Title level={4} style={{ margin: 0 }}>图书列表</Title>
          <div className="text-gray-500 text-sm">浏览并借阅您喜欢的图书</div>
        </div>
      </div>
      
      <Card className="flex-1 overflow-hidden shadow-sm" bodyStyle={{ padding: 0 }}>
        <Table 
          columns={columns} 
          dataSource={books} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default BookList;
