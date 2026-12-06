import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Box, Tab, Tabs } from "@mui/material";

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
        <Tabs value={activeTab} onChange={handleTabChange} centered>
          <Tab label="Профиль" />
          <Tab label="Мои заявки" />
        </Tabs>
        <Box className={styles.tabContent}>
          {activeTab === 0 ? <ProfileBar /> : <MyApplications />}
        </Box>
      </Box>
    </div>
  );
};

export default ProfilePage;
