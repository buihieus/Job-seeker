import { Button, Col, Row } from 'antd';
import {
    TeamOutlined,
    SolutionOutlined,
    GlobalOutlined,
    TrophyOutlined,
    ArrowRightOutlined,
    BankOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import styles from 'styles/client.module.scss';
import SearchClient from '@/components/client/search.client';
import JobCard from '@/components/client/card/job.card';
import CompanyCard from '@/components/client/card/company.card';

const statsData = [
    { icon: <SolutionOutlined />, value: '1,000+', label: 'Việc làm IT', color: '#1677ff' },
    { icon: <TeamOutlined />, value: '200+', label: 'Nhà tuyển dụng', color: '#52c41a' },
    { icon: <GlobalOutlined />, value: '10+', label: 'Tỉnh thành', color: '#fa8c16' },
    { icon: <TrophyOutlined />, value: '50K+', label: 'Ứng viên', color: '#eb2f96' },
];

const HomePage = () => {
    const navigate = useNavigate();

    return (
        <div className={styles["home-wrapper"]}>
            {/* Hero / Search */}
            <SearchClient />

            {/* Stats strip */}
            <div className={styles["stats-strip"]}>
                <div className={styles["stats-inner"]}>
                    <Row gutter={[24, 24]} justify="center">
                        {statsData.map((s, i) => (
                            <Col key={i} xs={12} sm={6}>
                                <div className={styles["stat-card"]}>
                                    <span className={styles["stat-icon"]} style={{ color: s.color }}>
                                        {s.icon}
                                    </span>
                                    <div className={styles["stat-value"]} style={{ color: s.color }}>
                                        {s.value}
                                    </div>
                                    <div className={styles["stat-label"]}>{s.label}</div>
                                </div>
                            </Col>
                        ))}
                    </Row>
                </div>
            </div>

            {/* Company section */}
            <div className={`${styles["container"]} ${styles["section-block"]}`}>
                <CompanyCard />
            </div>

            {/* Job section */}
            <div className={styles["section-alt"]}>
                <div className={`${styles["container"]} ${styles["section-block"]}`}>
                    <JobCard />
                </div>
            </div>

            {/* Bottom CTA Banner */}
            <div className={styles["cta-section"]}>
                <div className={styles["container"]}>
                    <div className={styles["cta-banner"]}>
                        <div className={styles["cta-content"]}>
                            <h2>Sẵn sàng cho bước tiến tiếp theo trong sự nghiệp?</h2>
                            <p>
                                Hàng trăm vị trí lập trình viên, kỹ sư phần mềm và chuyên gia công nghệ
                                đang chờ đón bạn ứng tuyển ngay hôm nay.
                            </p>
                        </div>
                        <div className={styles["cta-actions"]}>
                            <Button
                                type="primary"
                                size="large"
                                icon={<ArrowRightOutlined />}
                                onClick={() => navigate('/job')}
                                className={styles["cta-btn-primary"]}
                            >
                                Khám phá việc làm
                            </Button>
                            <Button
                                size="large"
                                icon={<BankOutlined />}
                                onClick={() => navigate('/company')}
                                className={styles["cta-btn-secondary"]}
                            >
                                Xem các công ty
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default HomePage;