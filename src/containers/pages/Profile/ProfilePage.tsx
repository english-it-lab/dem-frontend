import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Box, Tab, Tabs } from "@mui/material";

import Certificates from "@/components/profile/Certificates";
import MyApplications from "@/components/profile/MyApplications";
import ProfileBar from "@/components/profile/ProfileBar";

import styles from "./ProfilePage.module.scss";

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (_event: SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  return (
    <div className={styles.pageContainer}>
      <Box className={styles.tabsContainer}>
        <Tabs
          className={styles.tabs}
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Личный кабинет"
        >
          <Tab label="Профиль" />
          <Tab label="Мои заявки" />
          <Tab label="Документы" />
        </Tabs>
        <Box className={styles.tabContent}>
          {activeTab === 0 && <ProfileBar />}
          {activeTab === 1 && <MyApplications />}
          {activeTab === 2 && <Certificates />}
        </Box>
      </Box>
    </div>
  );
};

export default ProfilePage;
