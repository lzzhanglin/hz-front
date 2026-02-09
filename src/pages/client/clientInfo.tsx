import React, { useState, useEffect, useCallback } from 'react';
import { Table, Input, Button, Space, message, Typography, Tag, Form, Row, Col } from 'antd';
import type { TableProps } from 'antd';
import axios from 'axios';
import type { AxiosResponse } from 'axios';

const { Search } = Input;
const { Title } = Typography;

// 根据Java实体类定义TypeScript接口
interface HzClient {
  id: number;
  saleId: number;
  pmId: number;
  name: string;
  contactName: string;
  contactTel: string;
  email: string;
  address: string;
  comSource: number;
  comIndustry: string;
  number: string;
  comLevel: number;
  intendedProduct: number;
  mark: string;
  sort: number;
  status: number; // 注意：Java中是Byte，这里用number
  addBy: number;
  editBy: number;
  addTime: string; // Date在JSON中通常序列化为字符串
  editTime: string;
  isDel: number; // 注意：Java中是Byte，这里用number
  region: number;
}

// 定义API响应类型
interface ApiResponse {
  code: number;
  message: string;
  rows: HzClient[];
  total?: number;
}

// 假设的枚举或字典数据（实际应用中可能从API获取）
const STATUS_MAP: Record<number, { text: string; color: string }> = {
  0: { text: '无效', color: 'red' },
  1: { text: '有效', color: 'green' },
};

const COM_LEVEL_MAP: Record<number, string> = {
  1: '普通客户',
  2: '重要客户',
  3: 'VIP客户',
  4: '战略客户',
};

const COM_SOURCE_MAP: Record<number, string> = {
  1: '线上推广',
  2: '线下活动',
  3: '客户推荐',
  4: '合作伙伴',
  5: '其他',
};

const REGION_MAP: Record<number, string> = {
  1: '华北',
  2: '华东',
  3: '华南',
  4: '华中',
  5: '西南',
  6: '西北',
  7: '东北',
};

const INTENDED_PRODUCT_MAP: Record<number, string> = {
  1: '产品A',
  2: '产品B',
  3: '产品C',
  4: '产品D',
};

// 格式化日期显示
const formatDate = (dateString?: string): string => {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
  } catch (error) {
    return dateString;
  }
};

// 定义搜索表单字段类型
interface SearchFormValues {
  id?: string;
  name?: string;
  contactName?: string;
  comIndustry?: string;
  mark?: string;
}

const ClientInfo: React.FC = () => {
  const [clients, setClients] = useState<HzClient[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [total, setTotal] = useState<number>(0);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [form] = Form.useForm();

  // 获取客户列表
  const fetchClients = useCallback(async (searchParams: SearchFormValues = {}, page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const params: Record<string, any> = {
        page,
        pageSize,
        ...searchParams
      };
      
      // 清除空值的参数
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === undefined || params[key] === null) {
          delete params[key];
        }
      });
      
      const token = localStorage.getItem('hz-token');
      console.log("获取存储的token", token);
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const response: AxiosResponse<ApiResponse> = await axios.get('/api/client/list', {
        params,
        headers: {
          'Content-Type': 'application/json',
        },
      });
      console.log(response);

      if (response.data.code === 200) {
        setClients(response.data?.rows || []);
        setTotal(response.data.total || 0);
        setPagination({ current: page, pageSize });
      } else {
        message.error(response.data.message || '获取客户列表失败');
        setClients([]);
        setTotal(0);
      }
    } catch (error) {
      console.error('获取客户列表失败:', error);
      message.error('网络请求失败，请稍后重试');
      setClients([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  // 页面加载时获取全部客户
  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  // 处理查询
  const handleSearch = () => {
    form.validateFields().then(values => {
      setPagination({ ...pagination, current: 1 }); // 重置到第一页
      fetchClients(values, 1, pagination.pageSize);
    }).catch(error => {
      console.error('表单验证失败:', error);
    });
  };

  // 处理表格分页变化
  const handleTableChange = (newPagination: any) => {
    form.validateFields().then(values => {
      fetchClients(values, newPagination.current, newPagination.pageSize);
    });
  };

  // 处理重置
  const handleReset = () => {
    form.resetFields();
    setPagination({ ...pagination, current: 1 });
    fetchClients({}, 1, pagination.pageSize);
  };

  // 表格列定义 - 根据Java实体类字段配置
  const columns: TableProps<HzClient>['columns'] = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      sorter: true,
    },
    {
      title: '客户编号',
      dataIndex: 'number',
      key: 'number',
      width: 120,
    },
    {
      title: '客户名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      ellipsis: true,
    },
    {
      title: '联系人',
      dataIndex: 'contactName',
      key: 'contactName',
      width: 100,
    },
    {
      title: '联系方式',
      dataIndex: 'contactTel',
      key: 'contactTel',
      width: 130,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      width: 180,
      ellipsis: true,
    },
    {
      title: '地址',
      dataIndex: 'address',
      key: 'address',
      width: 200,
      ellipsis: true,
    },
    {
      title: '客户行业',
      dataIndex: 'comIndustry',
      key: 'comIndustry',
      width: 120,
    },
    {
      title: '客户来源',
      dataIndex: 'comSource',
      key: 'comSource',
      width: 100,
      render: (value: number) => COM_SOURCE_MAP[value] || value,
    },
    {
      title: '客户等级',
      dataIndex: 'comLevel',
      key: 'comLevel',
      width: 100,
      render: (value: number) => COM_LEVEL_MAP[value] || value,
    },
    {
      title: '意向产品',
      dataIndex: 'intendedProduct',
      key: 'intendedProduct',
      width: 100,
      render: (value: number) => INTENDED_PRODUCT_MAP[value] || value,
    },
    {
      title: '申报地区',
      dataIndex: 'region',
      key: 'region',
      width: 100,
      render: (value: number) => REGION_MAP[value] || value,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (value: number) => (
        <Tag color={STATUS_MAP[value]?.color || 'default'}>
          {STATUS_MAP[value]?.text || value}
        </Tag>
      ),
      filters: [
        { text: '有效', value: 1 },
        { text: '无效', value: 0 },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: '销售人员ID',
      dataIndex: 'saleId',
      key: 'saleId',
      width: 100,
    },
    {
      title: '项目经理ID',
      dataIndex: 'pmId',
      key: 'pmId',
      width: 100,
    },
    {
      title: '排序',
      dataIndex: 'sort',
      key: 'sort',
      width: 80,
    },
    {
      title: '备注',
      dataIndex: 'mark',
      key: 'mark',
      width: 150,
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'addTime',
      key: 'addTime',
      width: 180,
      render: formatDate,
      sorter: (a, b) => new Date(a.addTime).getTime() - new Date(b.addTime).getTime(),
    },
    {
      title: '编辑时间',
      dataIndex: 'editTime',
      key: 'editTime',
      width: 180,
      render: formatDate,
      sorter: (a, b) => new Date(a.editTime).getTime() - new Date(b.editTime).getTime(),
    },
    {
      title: '创建人',
      dataIndex: 'addBy',
      key: 'addBy',
      width: 100,
    },
    {
      title: '编辑人',
      dataIndex: 'editBy',
      key: 'editBy',
      width: 100,
    },
    {
      title: '是否删除',
      dataIndex: 'isDel',
      key: 'isDel',
      width: 100,
      render: (value: number) => value === 1 ? '是' : '否',
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>合志客户管理</Title>
      
      {/* 查询区域 */}
      <div style={{ marginBottom: 24, background: '#fff', padding: 24, borderRadius: 8 }}>
        <Form
          form={form}
          layout="vertical"
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item
                label="客户ID"
                name="id"
              >
                <Input 
                  placeholder="请输入客户ID" 
                  allowClear
                />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item
                label="客户名称"
                name="name"
              >
                <Input 
                  placeholder="请输入客户名称" 
                  allowClear
                />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item
                label="联系人"
                name="contactName"
              >
                <Input 
                  placeholder="请输入联系人" 
                  allowClear
                />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item
                label="客户行业"
                name="comIndustry"
              >
                <Input 
                  placeholder="请输入客户行业" 
                  allowClear
                />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item
                label="备注"
                name="mark"
              >
                <Input 
                  placeholder="请输入备注关键字" 
                  allowClear
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row>
            <Col span={24} style={{ textAlign: 'right' }}>
              <Space>
                <Button type="primary" onClick={handleSearch}>
                  查询
                </Button>
                <Button onClick={handleReset}>
                  重置
                </Button>
              </Space>
            </Col>
          </Row>
        </Form>
        
        <div style={{ color: '#999', fontSize: 12, marginTop: 16 }}>
          提示：不输入任何查询条件直接查询，将返回全部客户列表
        </div>
      </div>

      {/* 客户列表 */}
      <div style={{ background: '#fff', padding: 24, borderRadius: 8 }}>
        <Table<HzClient>
          columns={columns}
          dataSource={clients}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          onChange={handleTableChange}
          scroll={{ x: 3000 }} // 由于列较多，设置较大的横向滚动
          locale={{
            emptyText: '暂无客户数据',
          }}
          bordered
          size="middle"
        />
      </div>
    </div>
  );
};

export default ClientInfo;