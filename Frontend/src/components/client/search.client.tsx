import { Button, Col, Form, Row, Select } from 'antd';
import { EnvironmentOutlined, MonitorOutlined, SearchOutlined, RocketOutlined, FireOutlined } from '@ant-design/icons';
import { LOCATION_LIST, SKILLS_LIST } from '@/config/utils';
import { ProForm } from '@ant-design/pro-components';
import { useNavigate } from 'react-router-dom';
import styles from 'styles/client.module.scss';

const POPULAR_SKILLS = [
    { label: 'React.JS', value: 'REACT.JS' },
    { label: 'Nest.JS', value: 'NEST.JS' },
    { label: 'TypeScript', value: 'TYPESCRIPT' },
    { label: 'Java', value: 'JAVA' },
    { label: 'Fullstack', value: 'FULLSTACK' },
];

const SearchClient = () => {
    const optionsSkills = SKILLS_LIST;
    const optionsLocations = LOCATION_LIST;
    const [form] = Form.useForm();
    const navigate = useNavigate();

    const onFinish = async (values: { skills?: string[]; location?: string[] }) => {
        const params = new URLSearchParams();
        if (values?.skills && values.skills.length > 0) {
            params.set('skills', values.skills.join(','));
        }
        if (values?.location && values.location.length > 0) {
            const locs = values.location.filter(l => l !== 'ALL');
            if (locs.length > 0) {
                params.set('location', locs.join(','));
            }
        }
        const query = params.toString();
        navigate(query ? `/job?${query}` : '/job');
    };

    const handleSelectPopularSkill = (skillValue: string) => {
        const currentSkills: string[] = form.getFieldValue('skills') || [];
        const nextSkills = currentSkills.includes(skillValue)
            ? currentSkills.filter(s => s !== skillValue)
            : [...currentSkills, skillValue];
        form.setFieldValue('skills', nextSkills);
    };

    return (
        <div className={styles['hero-section']}>
            <div className={styles['hero-overlay']} />
            <div className={styles['hero-content']}>
                <div className={styles['hero-badge']}>
                    <RocketOutlined /> Nền tảng tuyển dụng IT hàng đầu Việt Nam
                </div>
                <h1 className={styles['hero-title']}>
                    Việc Làm IT Cho
                    <span className={styles['hero-title-highlight']}> Developer "Chất"</span>
                </h1>
                <p className={styles['hero-subtitle']}>
                    Khám phá hàng nghìn cơ hội việc làm IT từ các công ty công nghệ hàng đầu.
                    Kết nối tài năng – Kiến tạo tương lai.
                </p>

                <div className={styles['hero-search-box']}>
                    <ProForm
                        form={form}
                        onFinish={onFinish}
                        submitter={{ render: () => <></> }}
                    >
                        <Row gutter={[12, 12]} align="middle">
                            <Col span={24} md={11}>
                                <ProForm.Item name="skills" style={{ marginBottom: 0 }}>
                                    <Select
                                        mode="multiple"
                                        allowClear
                                        showArrow={false}
                                        size="large"
                                        style={{ width: '100%' }}
                                        placeholder={
                                            <span style={{ color: '#aaa' }}>
                                                <MonitorOutlined style={{ marginRight: 6 }} />
                                                Tìm theo kỹ năng (React.JS, Nest.JS...)
                                            </span>
                                        }
                                        optionLabelProp="label"
                                        options={optionsSkills}
                                    />
                                </ProForm.Item>
                            </Col>
                            <Col span={24} md={8}>
                                <ProForm.Item name="location" style={{ marginBottom: 0 }}>
                                    <Select
                                        mode="multiple"
                                        allowClear
                                        showArrow={false}
                                        size="large"
                                        style={{ width: '100%' }}
                                        placeholder={
                                            <span style={{ color: '#aaa' }}>
                                                <EnvironmentOutlined style={{ marginRight: 6 }} />
                                                Địa điểm...
                                            </span>
                                        }
                                        optionLabelProp="label"
                                        options={optionsLocations}
                                    />
                                </ProForm.Item>
                            </Col>
                            <Col span={24} md={5}>
                                <Button
                                    type="primary"
                                    size="large"
                                    icon={<SearchOutlined />}
                                    onClick={() => form.submit()}
                                    block
                                    className={styles['hero-search-btn']}
                                >
                                    Tìm Kiếm
                                </Button>
                            </Col>
                        </Row>
                    </ProForm>
                </div>

                <div className={styles['hero-tags']}>
                    <span className={styles['hero-tags-label']}>
                        <FireOutlined style={{ color: '#ff7043' }} /> Phổ biến:
                    </span>
                    {POPULAR_SKILLS.map(tag => (
                        <span
                            key={tag.value}
                            className={styles['hero-tag']}
                            onClick={() => handleSelectPopularSkill(tag.value)}
                        >
                            {tag.label}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
export default SearchClient;
