import { Col, Row, Statistic } from 'antd';
import {
    TeamOutlined,
    SolutionOutlined,
    GlobalOutlined,
    TrophyOutlined,
} from '@ant-design/icons';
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
        </div>
    );
}

export default HomePage;