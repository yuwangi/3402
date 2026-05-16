import React, { useEffect, useState } from 'react';
import { Table, Tag, Card, Typography, message, Button } from 'antd';
import { Clock, AlertTriangle } from 'lucide-react';
import request from '../utils/request';
import moment from 'moment';

const { Title, Text } = Typography;

const MyRecords: React.FC = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const violationCount = parseInt(localStorage.getItem('violationCount') || '0', 10);
  const isSuspended = violationCount >= 3;

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await request.get('/books/my-records');
      setRecords(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleReturn = async (id: number) => {
    try {
      await request.post(`/books/records/${id}/return`);
      message.success('归还成功');
      
      // We should ideally fetch violation count again from server, or just fetch records
      // but to keep it simple, we re-fetch records and if they became suspended we know by next login
      fetchRecords();
    } catch (error) {
    }
  };

  const calculateOvertime = (dueDate: string, returnDate?: string) => {
    const end = returnDate ? moment(returnDate) : moment();
    const due = moment(dueDate);
    if (end.isAfter(due)) {
      const duration = moment.duration(end.diff(due));
      const days = Math.floor(duration.asDays());
      const hours = duration.hours();
      return `${days}天${hours}小时`;
    }
    return '';
  };

  const columns = [
    {
      title: '书名',
      dataIndex: ['book', 'title'],
      key: 'title',
      render: (text: string) => <span className="font-semibold text-gray-800">{text}</span>,
    },
    {
      title: '借阅时间',
      dataIndex: 'borrowDate',
      key: 'borrowDate',
      render: (text: string) => moment(text).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '应还时间',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (text: string) => <Text type="warning">{moment(text).format('YYYY-MM-DD HH:mm:ss')}</Text>,
    },
    {
      title: '实际归还时间',
      dataIndex: 'returnDate',
      key: 'returnDate',
      render: (text: string) => text ? moment(text).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
    {
      title: '状态',
      key: 'status',
      render: (_: any, record: any) => {
        switch (record.status) {
          case 0:
            return <Tag color="blue">借阅中</Tag>;
          case 1:
            return <Tag color="green">按时归还</Tag>;
          case 2:
            return <Tag color="red">逾期且已归还 (违规)</Tag>;
          case 3:
            return <Tag color="volcano">逾期未还</Tag>;
          default:
            return <Tag>未知</Tag>;
        }
      },
    },
    {
      title: '超时时长',
      key: 'overtime',
      render: (_: any, record: any) => {
        if (record.status === 2 || record.status === 3 || (record.status === 0 && moment().isAfter(moment(record.dueDate)))) {
           return <Text type="danger">{calculateOvertime(record.dueDate, record.returnDate)}</Text>;
        }
        return '-';
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        (record.status === 0 || record.status === 3) ? (
          <Button type="primary" size="small" onClick={() => handleReturn(record.id)}>
            归还图书
          </Button>
        ) : null
      ),
    }
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center mr-3">
            <Clock className="text-orange-500 w-5 h-5" />
          </div>
          <div>
            <Title level={4} style={{ margin: 0 }}>我的借阅与违规记录</Title>
            <div className="text-gray-500 text-sm">查看您的借阅历史及逾期情况</div>
          </div>
        </div>
        
        {isSuspended && (
          <div className="flex items-center text-red-600 bg-red-50 px-4 py-2 rounded-lg border border-red-100">
            <AlertTriangle className="w-4 h-4 mr-2" />
            <span className="font-semibold text-sm">您的账号因违规次数达到3次已被停用</span>
          </div>
        )}
      </div>
      
      <Card className="flex-1 overflow-hidden shadow-sm" bodyStyle={{ padding: 0 }}>
        <Table 
          columns={columns} 
          dataSource={records} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default MyRecords;
