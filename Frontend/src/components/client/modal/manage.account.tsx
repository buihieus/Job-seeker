import { Avatar, Button, Col, Form, Input, InputNumber, Modal, Row, Select, Spin, Table, Tabs, Tag, message, notification } from "antd";
import { isMobile } from "react-device-detect";
import type { TabsProps } from 'antd';
import { IResume, IUpdateProfile } from "@/types/backend";
import { useState, useEffect } from 'react';
import { callFetchAccount, callFetchResumeByUser, callUpdateAccount } from "@/config/api";
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setUserLoginInfo } from "@/redux/slice/accountSlide";
import { MailOutlined, SaveOutlined, UserOutlined } from "@ant-design/icons";

interface IProps {
    open: boolean;
    onClose: (v: boolean) => void;
}

const UserResume = (props: any) => {
    const [listCV, setListCV] = useState<IResume[]>([]);
    const [isFetching, setIsFetching] = useState<boolean>(false);

    useEffect(() => {
        const init = async () => {
            setIsFetching(true);
            const res = await callFetchResumeByUser();
            if (res && res.data) {
                setListCV(res.data as IResume[])
            }
            setIsFetching(false);
        }
        init();
    }, [])

    const columns: ColumnsType<IResume> = [
        {
            title: 'STT',
            key: 'index',
            width: 50,
            align: "center",
            render: (text, record, index) => {
                return (
                    <>
                        {(index + 1)}
                    </>)
            }
        },
        {
            title: 'Công Ty',
            dataIndex: ["companyId", "name"],

        },
        {
            title: 'Vị trí',
            dataIndex: ["jobId", "name"],

        },
        {
            title: 'Trạng thái',
            dataIndex: "status",
        },
        {
            title: 'Ngày rải CV',
            dataIndex: "createdAt",
            render(value, record, index) {
                return (
                    <>{dayjs(record.createdAt).format('DD-MM-YYYY HH:mm:ss')}</>
                )
            },
        },
        {
            title: '',
            dataIndex: "",
            render(value, record, index) {
                return (
                    <a
                        href={`${import.meta.env.VITE_BACKEND_URL}/images/resume/${record?.url}`}
                        target="_blank"
                    >Chi tiết</a>
                )
            },
        },
    ];

    return (
        <div>
            <Table<IResume>
                rowKey="_id"
                columns={columns}
                dataSource={listCV}
                loading={isFetching}
                pagination={false}
            />
        </div>
    )
}

const normalizeGender = (gender?: string) => {
    if (!gender) return undefined;
    const upper = gender.toUpperCase();
    if (upper === 'MALE' || upper === 'FEMALE' || upper === 'OTHER') {
        return upper;
    }
    return undefined;
};

const UserUpdateInfo = () => {
    const [form] = Form.useForm();
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.account.user);

    const [isFetching, setIsFetching] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    useEffect(() => {
        if (user?._id) {
            form.setFieldsValue({
                email: user.email,
                name: user.name,
                age: user.age,
                gender: normalizeGender(user.gender),
                address: user.address,
            });
        }
    }, [user, form]);

    useEffect(() => {
        const loadProfile = async () => {
            setIsFetching(true);
            try {
                const res = await callFetchAccount();
                if (res && res.data?.user) {
                    const profile = res.data.user;
                    dispatch(setUserLoginInfo(profile));
                    form.setFieldsValue({
                        email: profile.email,
                        name: profile.name,
                        age: profile.age,
                        gender: normalizeGender(profile.gender),
                        address: profile.address,
                    });
                }
            } finally {
                setIsFetching(false);
            }
        };
        loadProfile();
    }, [dispatch, form]);

    const onFinish = async (values: IUpdateProfile) => {
        setIsSubmitting(true);
        try {
            const payload: IUpdateProfile = {
                name: values.name.trim(),
                age: Number(values.age),
                gender: values.gender,
                address: values.address.trim(),
            };
            const res = await callUpdateAccount(payload);
            if (res && res.data?.user) {
                dispatch(setUserLoginInfo(res.data.user));
                message.success('Cập nhật thông tin tài khoản thành công!');
            } else {
                const desc = Array.isArray(res?.message)
                    ? res.message.join(', ')
                    : res?.message || 'Không thể cập nhật thông tin.';
                notification.error({
                    message: 'Có lỗi xảy ra',
                    description: desc,
                });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Spin spinning={isFetching}>
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    padding: '14px 18px',
                    marginBottom: 20,
                    borderRadius: 12,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                }}
            >
                <Avatar
                    size={52}
                    icon={<UserOutlined />}
                    style={{ backgroundColor: '#1677ff', fontWeight: 600, flexShrink: 0 }}
                >
                    {user?.name?.substring(0, 2)?.toUpperCase()}
                </Avatar>
                <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 16, fontWeight: 600, color: '#0f172a' }}>
                            {user?.name || 'Người dùng'}
                        </span>
                        {user?.role?.name && <Tag color="blue">{user.role.name}</Tag>}
                    </div>
                    <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
                        <MailOutlined style={{ marginRight: 6 }} />
                        {user?.email}
                    </div>
                </div>
            </div>

            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                autoComplete="off"
            >
                <Row gutter={16}>
                    <Col xs={24} md={12}>
                        <Form.Item
                            label="Email"
                            name="email"
                        >
                            <Input disabled />
                        </Form.Item>
                    </Col>

                    <Col xs={24} md={12}>
                        <Form.Item
                            label="Họ tên"
                            name="name"
                            rules={[
                                { required: true, message: 'Họ tên không được để trống!' },
                                { whitespace: true, message: 'Họ tên không được chỉ chứa khoảng trắng!' },
                            ]}
                        >
                            <Input placeholder="Nhập họ tên của bạn" />
                        </Form.Item>
                    </Col>

                    <Col xs={24} md={12}>
                        <Form.Item
                            label="Tuổi"
                            name="age"
                            rules={[
                                { required: true, message: 'Tuổi không được để trống!' },
                                {
                                    type: 'number',
                                    min: 1,
                                    max: 120,
                                    message: 'Tuổi phải nằm trong khoảng 1 đến 120!',
                                },
                            ]}
                        >
                            <InputNumber
                                min={1}
                                max={120}
                                style={{ width: '100%' }}
                                placeholder="Nhập tuổi"
                            />
                        </Form.Item>
                    </Col>

                    <Col xs={24} md={12}>
                        <Form.Item
                            label="Giới tính"
                            name="gender"
                            rules={[{ required: true, message: 'Giới tính không được để trống!' }]}
                        >
                            <Select placeholder="Chọn giới tính">
                                <Select.Option value="MALE">Nam</Select.Option>
                                <Select.Option value="FEMALE">Nữ</Select.Option>
                                <Select.Option value="OTHER">Khác</Select.Option>
                            </Select>
                        </Form.Item>
                    </Col>

                    <Col span={24}>
                        <Form.Item
                            label="Địa chỉ"
                            name="address"
                            rules={[
                                { required: true, message: 'Địa chỉ không được để trống!' },
                                { whitespace: true, message: 'Địa chỉ không được chỉ chứa khoảng trắng!' },
                            ]}
                        >
                            <Input placeholder="Nhập địa chỉ liên hệ" />
                        </Form.Item>
                    </Col>
                </Row>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                    <Button
                        type="primary"
                        htmlType="submit"
                        icon={<SaveOutlined />}
                        loading={isSubmitting}
                    >
                        Cập nhật thông tin
                    </Button>
                </div>
            </Form>
        </Spin>
    );
};

const ManageAccount = (props: IProps) => {
    const { open, onClose } = props;

    const onChange = (key: string) => {
        // console.log(key);
    };

    const items: TabsProps['items'] = [
        {
            key: 'user-resume',
            label: `Rải CV`,
            children: <UserResume />,
        },

        {
            key: 'user-update-info',
            label: `Cập nhật thông tin`,
            children: <UserUpdateInfo />,
        },
        {
            key: 'user-password',
            label: `Thay đổi mật khẩu`,
            children: `//todo`,
        },
    ];


    return (
        <>
            <Modal
                title="Quản lý tài khoản"
                open={open}
                onCancel={() => onClose(false)}
                maskClosable={false}
                footer={null}
                destroyOnClose={true}
                width={isMobile ? "100%" : "1000px"}
            >

                <div style={{ minHeight: 400 }}>
                    <Tabs
                        defaultActiveKey="user-resume"
                        items={items}
                        onChange={onChange}
                    />
                </div>

            </Modal>
        </>
    )
}

export default ManageAccount;
