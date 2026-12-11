import { useEffect, useMemo, useRef, useState } from "react";
import {
  getOfflineTransactions,
  saveOfflineTransaction,
} from "./offlineStorage";
import Stock from "./Stock";
import { NativeBiometric, BiometryType } from "@capgo/capacitor-native-biometric";

const API_URL =
  "https://vigilant-bassoon-r4jpj7rxrgrxhx7p9-5000.app.github.dev";

const DEMO_BENEFICIARY = {
  card: "RC1001",
  name: "Ravi Kumar",
  family: "4 Members",
  village: "Bengaluru",
  riceEntitlement: 20,
  wheatEntitlement: 10,
};

// English is the fallback language.
// Missing translations automatically display the English text.
const translations = {
  English: {},

  Kannada: {
    Dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    "Customer Search": "ಗ್ರಾಹಕರ ಹುಡುಕಾಟ",
    Authentication: "ದೃಢೀಕರಣ",
    Entitlement: "ಪಡಿತರ ಹಕ್ಕು",
    "Ration Distribution": "ಪಡಿತರ ವಿತರಣೆ",
    Transactions: "ವಹಿವಾಟುಗಳು",
    "Pending Transactions": "ಬಾಕಿ ವಹಿವಾಟುಗಳು",
    Stock: "ದಾಸ್ತಾನು",
    Settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    "Shopkeeper Panel": "ಅಂಗಡಿ ಮಾಲೀಕರ ವಿಭಾಗ",
    "Smart Ration Management System": "ಸ್ಮಾರ್ಟ್ ಪಡಿತರ ನಿರ್ವಹಣಾ ವ್ಯವಸ್ಥೆ",
    "Total Customers": "ಒಟ್ಟು ಗ್ರಾಹಕರು",
    Connection: "ಸಂಪರ್ಕ",
    Online: "ಆನ್‌ಲೈನ್",
    Offline: "ಆಫ್‌ಲೈನ್",
    "Search Customer": "ಗ್ರಾಹಕರನ್ನು ಹುಡುಕಿ",
    "Ration Card Number": "ಪಡಿತರ ಚೀಟಿ ಸಂಖ್ಯೆ",
    Search: "ಹುಡುಕಿ",
    "Customer Details": "ಗ್ರಾಹಕರ ವಿವರಗಳು",
    Name: "ಹೆಸರು",
    Family: "ಕುಟುಂಬ",
    Village: "ಗ್ರಾಮ",
    Customer: "ಗ್ರಾಹಕ",
    "Customer Authentication": "ಗ್ರಾಹಕ ದೃಢೀಕರಣ",
    "Monthly Entitlement": "ಮಾಸಿಕ ಪಡಿತರ ಹಕ್ಕು",
    "Rice Entitlement": "ಅಕ್ಕಿ ಪಡಿತರ",
    "Wheat Entitlement": "ಗೋಧಿ ಪಡಿತರ",
    "Rice Quantity (kg)": "ಅಕ್ಕಿ ಪ್ರಮಾಣ (ಕೆಜಿ)",
    "Wheat Quantity (kg)": "ಗೋಧಿ ಪ್ರಮಾಣ (ಕೆಜಿ)",
    "Save Distribution": "ವಿತರಣೆಯನ್ನು ಉಳಿಸಿ",
    "Transaction History": "ವಹಿವಾಟಿನ ಇತಿಹಾಸ",
    "Transaction ID": "ವಹಿವಾಟು ID",
    "Card Number": "ಚೀಟಿ ಸಂಖ್ಯೆ",
    Status: "ಸ್ಥಿತಿ",
    Date: "ದಿನಾಂಕ",
    "Sync Now": "ಈಗ ಸಿಂಕ್ ಮಾಡಿ",
    "Syncing...": "ಸಿಂಕ್ ಆಗುತ್ತಿದೆ...",
    Synced: "ಸಿಂಕ್ ಆಗಿದೆ",
    "Pending Offline": "ಆಫ್‌ಲೈನ್ ಬಾಕಿ",
    "Pending Sync": "ಸಿಂಕ್ ಬಾಕಿ",
    "Shop Stock": "ಅಂಗಡಿ ದಾಸ್ತಾನು",
    Language: "ಭಾಷೆ",
    "Welcome, Shopkeeper!": "ಸ್ವಾಗತ, ಅಂಗಡಿ ಮಾಲೀಕರೇ!",
    "Demo record": "ಡೆಮೊ ದಾಖಲೆ",
    "Saved in this browser": "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ",
    "Awaiting server sync": "ಸರ್ವರ್ ಸಿಂಕ್‌ಗಾಗಿ ಕಾಯುತ್ತಿದೆ",
    "Live browser connection status": "ಲೈವ್ ಬ್ರೌಸರ್ ಸಂಪರ್ಕ ಸ್ಥಿತಿ",
    "Demo customer card": "ಡೆಮೊ ಗ್ರಾಹಕ ಕಾರ್ಡ್",
    "Search customers, verify identity, check entitlement, distribute ration, and view saved transactions.":
      "ಗ್ರಾಹಕಗಳನ್ನು ಹುಡುಕಿ, ಗುರುತನ್ನು ಪರಿಶೀಲಿಸಿ, ಪಡಿತರ ಹಕ್ಕನ್ನು ಪರಿಶೀಲಿಸಿ, ಪಡಿತರ ವಿತರಿಸಿ ಮತ್ತು ಉಳಿಸಿದ ವಹಿವಾಟುಗಳನ್ನು ವೀಕ್ಷಿಸಿ.",
    "Customer found successfully.": "ಗ್ರಾಹಕ ಯಶಸ್ವಿಯಾಗಿ ಕಂಡುಬಂದಿದ್ದಾರೆ.",
    "Customer not found. Try demo card RC1001.": "ಗ್ರಾಹಕ ಕಂಡುಬಂದಿಲ್ಲ. RC1001 ಡೆಮೊ ಕಾರ್ಡ್ ಪ್ರಯತ್ನಿಸಿ.",
    "Search for a customer first.": "ಮೊದಲು ಗ್ರಾಹಕರನ್ನು ಹುಡುಕಿ.",
    "Please authenticate the customer first.": "ಮೊದಲು ಗ್ರಾಹಕಯನ್ನು ದೃಢೀಕರಿಸಿ.",
    "No transactions available yet.": "ಇನ್ನೂ ಯಾವುದೇ ವಹಿವಾಟುಗಳಿಲ್ಲ.",
    "Sync completed.": "ಸಿಂಕ್ ಪೂರ್ಣಗೊಂಡಿದೆ.",
    "Loading saved transactions...": "ಉಳಿಸಿದ ವಹಿವಾಟುಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
    "Pending count": "ಬಾಕಿ ವಹಿವಾಟುಗಳ ಸಂಖ್ಯೆ",
    "Authentication": "ದೃಢೀಕರಣ",
    Verified: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
    "Not verified": "ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ",
    "Rice (kg)": "ಅಕ್ಕಿ (ಕೆಜಿ)",
    "Wheat (kg)": "ಗೋಧಿ (ಕೆಜಿ)",
    "No receipt available": "ರಸೀದಿ ಲಭ್ಯವಿಲ್ಲ",
    "Ration Distribution Receipt": "ಪಡಿತರ ವಿತರಣೆಯ ರಸೀದಿ",
    "Ration Card": "ಪಡಿತರ ಚೀಟಿ",
    "Thank you!": "ಧನ್ಯವಾದಗಳು!",
    "Print Receipt": "ರಸೀದಿ ಮುದ್ರಿಸಿ",
    "Back to Dashboard": "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ",
    "You are offline. Transactions remain saved on this device.":
      "ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ವಹಿವಾಟುಗಳು ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಯುತ್ತವೆ.",
    "There are no pending transactions to sync.":
      "ಸಿಂಕ್ ಮಾಡಲು ಯಾವುದೇ ಬಾಕಿ ವಹಿವಾಟುಗಳಿಲ್ಲ.",
    "Saved locally. Starting server synchronization...":
      "ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ. ಸರ್ವರ್ ಸಿಂಕ್ ಪ್ರಾರಂಭವಾಗುತ್ತಿದೆ...",
    "Saved safely on this device while offline.":
      "ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿರುವಾಗ ಈ ಸಾಧನದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.",
    "Insufficient stock available!": "ಸಾಕಷ್ಟು ದಾಸ್ತಾನು ಲಭ್ಯವಿಲ್ಲ!",
    "Storage": "ಸಂಗ್ರಹಣೆ",
    "Shopkeeper": "ಅಂಗಡಿ ಮಾಲೀಕ",
    "Demo Shopkeeper": "ಡೆಮೊ ಅಂಗಡಿ ಮಾಲೀಕ",
    "Government Rice History": "ಸರ್ಕಾರಿ ಅಕ್ಕಿ ಇತಿಹಾಸ",
    "Government Grocery Scheme Benefits": "ಸರ್ಕಾರಿ ಕಿರಾಣಿ ಯೋಜನೆಯ ಪ್ರಯೋಜನಗಳು",
    "Government Rice Supply": "ಸರ್ಕಾರದಿಂದ ಬಂದ ಅಕ್ಕಿ",
    "Rice Received (kg)": "ಪಡೆದ ಅಕ್ಕಿ (ಕೆಜಿ)",
    "Rice Distributed (kg)": "ವಿತರಿಸಿದ ಅಕ್ಕಿ (ಕೆಜಿ)",
    "Remaining Rice (kg)": "ಉಳಿದ ಅಕ್ಕಿ (ಕೆಜಿ)",
    "Record Government Supply": "ಸರ್ಕಾರಿ ಪೂರೈಕೆಯನ್ನು ದಾಖಲಿಸಿ",
    "Supply History": "ಪೂರೈಕೆ ಇತಿಹಾಸ",
    "Received from Government": "ಸರ್ಕಾರದಿಂದ ಸ್ವೀಕರಿಸಲಾಗಿದೆ",
    "Report Suspicious Customer": "ಸಂದೇಹಾಸ್ಪದ ಗ್ರಾಹಕರನ್ನು ವರದಿ ಮಾಡಿ",
    "Security Alerts": "ಭದ್ರತಾ ಎಚ್ಚರಿಕೆಗಳು",
    "No security alerts.": "ಯಾವುದೇ ಭದ್ರತಾ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ.",
    "This customer has been reported for verification. Please verify with authorized records.":
      "ಈ ಗ್ರಾಹಕರನ್ನು ಪರಿಶೀಲನೆಗಾಗಿ ವರದಿ ಮಾಡಲಾಗಿದೆ. ಅಧಿಕೃತ ದಾಖಲೆಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.",
    "Area alert preview (this device only)": "ಪ್ರದೇಶದ ಎಚ್ಚರಿಕೆ ಪೂರ್ವವೀಕ್ಷಣೆ (ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ)",
  },

  Hindi: {
    Dashboard: "डैशबोर्ड",
    "Customer Search": "ग्राहक खोज",
    Authentication: "प्रमाणीकरण",
    Entitlement: "राशन पात्रता",
    "Ration Distribution": "राशन वितरण",
    Transactions: "लेन-देन",
    "Pending Transactions": "लंबित लेन-देन",
    Stock: "स्टॉक",
    Settings: "सेटिंग्स",
    "Shopkeeper Panel": "दुकानदार पैनल",
    "Smart Ration Management System": "स्मार्ट राशन प्रबंधन प्रणाली",
    "Total Customers": "कुल ग्राहक",
    Connection: "कनेक्शन",
    Online: "ऑनलाइन",
    Offline: "ऑफलाइन",
    "Search Customer": "ग्राहक खोजें",
    "Ration Card Number": "राशन कार्ड नंबर",
    Search: "खोजें",
    "Customer Details": "ग्राहक विवरण",
    Name: "नाम",
    Family: "परिवार",
    Village: "गाँव",
    Customer: "ग्राहक",
    "Customer Authentication": "ग्राहक प्रमाणीकरण",
    "Monthly Entitlement": "मासिक राशन पात्रता",
    "Rice Entitlement": "चावल पात्रता",
    "Wheat Entitlement": "गेहूँ पात्रता",
    "Rice Quantity (kg)": "चावल की मात्रा (किलो)",
    "Wheat Quantity (kg)": "गेहूँ की मात्रा (किलो)",
    "Save Distribution": "वितरण सहेजें",
    "Transaction History": "लेन-देन इतिहास",
    "Transaction ID": "लेन-देन ID",
    "Card Number": "कार्ड नंबर",
    Status: "स्थिति",
    Date: "तारीख",
    "Sync Now": "अभी सिंक करें",
    "Syncing...": "सिंक हो रहा है...",
    Synced: "सिंक हो गया",
    "Pending Offline": "ऑफलाइन लंबित",
    "Pending Sync": "सिंक लंबित",
    "Shop Stock": "दुकान का स्टॉक",
    Language: "भाषा",
    "Welcome, Shopkeeper!": "स्वागत है, दुकानदार!",
    "Demo record": "डेमो रिकॉर्ड",
    "Saved in this browser": "इस ब्राउज़र में सहेजा गया",
    "Awaiting server sync": "सर्वर सिंक की प्रतीक्षा है",
    "Live browser connection status": "लाइव ब्राउज़र कनेक्शन स्थिति",
    "Demo customer card": "डेमो ग्राहक कार्ड",
    "Search customers, verify identity, check entitlement, distribute ration, and view saved transactions.":
      "ग्राहकों को खोजें, पहचान सत्यापित करें, राशन पात्रता जांचें, राशन वितरित करें और सहेजे गए लेन-देन देखें।",
    "Customer found successfully.": "ग्राहक सफलतापूर्वक मिल गया।",
    "Customer not found. Try demo card RC1001.": "ग्राहक नहीं मिला। RC1001 डेमो कार्ड आज़माएँ।",
    "Search for a customer first.": "पहले ग्राहक खोजें।",
    "Please authenticate the customer first.": "पहले ग्राहक का प्रमाणीकरण करें।",
    "No transactions available yet.": "अभी कोई लेन-देन उपलब्ध नहीं है।",
    "Sync completed.": "सिंक पूरा हुआ।",
    "Loading saved transactions...": "सहेजे गए लेन-देन लोड हो रहे हैं...",
    "Pending count": "लंबित संख्या",
    Verified: "सत्यापित",
    "Not verified": "सत्यापित नहीं",
    "Rice (kg)": "चावल (किलो)",
    "Wheat (kg)": "गेहूँ (किलो)",
    "No receipt available": "कोई रसीद उपलब्ध नहीं है",
    "Ration Distribution Receipt": "राशन वितरण रसीद",
    "Ration Card": "राशन कार्ड",
    "Thank you!": "धन्यवाद!",
    "Print Receipt": "रसीद प्रिंट करें",
    "Back to Dashboard": "डैशबोर्ड पर वापस जाएँ",
    "You are offline. Transactions remain saved on this device.":
      "आप ऑफलाइन हैं। लेन-देन इस डिवाइस पर सुरक्षित रहेंगे।",
    "There are no pending transactions to sync.": "सिंक करने के लिए कोई लंबित लेन-देन नहीं है।",
    "Saved locally. Starting server synchronization...": "स्थानीय रूप से सहेजा गया। सर्वर सिंक शुरू हो रहा है...",
    "Saved safely on this device while offline.": "ऑफलाइन होने पर इस डिवाइस पर सुरक्षित रूप से सहेजा गया।",
    "Insufficient stock available!": "पर्याप्त स्टॉक उपलब्ध नहीं है!",
    Storage: "स्टोरेज",
    Shopkeeper: "दुकानदार",
    "Demo Shopkeeper": "डेमो दुकानदार",
    "Government Rice History": "सरकारी चावल का इतिहास",
    "Government Grocery Scheme Benefits": "सरकारी किराना योजना के लाभ",
    "Government Rice Supply": "सरकार से प्राप्त चावल",
    "Rice Received (kg)": "प्राप्त चावल (किलो)",
    "Rice Distributed (kg)": "वितरित चावल (किलो)",
    "Remaining Rice (kg)": "शेष चावल (किलो)",
    "Record Government Supply": "सरकारी आपूर्ति दर्ज करें",
    "Supply History": "आपूर्ति इतिहास",
    "Received from Government": "सरकार से प्राप्त",
    "Report Suspicious Customer": "संदिग्ध ग्राहक की रिपोर्ट करें",
    "Security Alerts": "सुरक्षा अलर्ट",
    "No security alerts.": "कोई सुरक्षा अलर्ट नहीं है।",
    "This customer has been reported for verification. Please verify with authorized records.":
      "इस ग्राहक को सत्यापन के लिए रिपोर्ट किया गया है। कृपया अधिकृत रिकॉर्ड से जांचें।",
    "Area alert preview (this device only)": "क्षेत्र अलर्ट पूर्वावलोकन (केवल इस डिवाइस पर)",
  },

};const languages = ["English", "Kannada", "Hindi"];
const menuItems = [
  "Dashboard",
  "Government Rice History",
  "Customer Search",
  "Authentication",
  "Entitlement",
  "Ration Distribution",
  "Complaints & Requests",
  "Government Grocery Scheme Benefits",
  "Transactions",
  "Pending Transactions",
  "Stock",
  "Settings",
];

const styles = {
  app: {
    minHeight: "100vh",
    display: "flex",
    background: "#F3F5F7",
    color: "#263238",
    fontFamily: "Times New Roman, Georgia, serif",
  },
  sidebar: {
    width: "245px",
    minHeight: "100vh",
    background: "linear-gradient(180deg, #17191F, #17191F)",
    color: "#FFFFFF",
    padding: "24px 16px",
    boxSizing: "border-box",
    flexShrink: 0,
  },
  logo: {
    fontSize: "21px",
    fontWeight: "bold",
    marginBottom: "8px",
  },
  subtitle: {
    fontSize: "12px",
    opacity: 0.8,
    marginBottom: "20px",
  },
  menuButton: {
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "12px 14px",
    marginBottom: "7px",
    border: "none",
    borderRadius: "8px",
    color: "#FFFFFF",
    cursor: "pointer",
    fontSize: "14px",
  },
  main: {
    flex: 1,
    minWidth: 0,
    padding: "28px",
    boxSizing: "border-box",
  },
  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "25px",
  },
  heading: {
    margin: 0,
    fontSize: "25px",
    color: "#123B63",
  },
  muted: {
    color: "#718096",
    fontSize: "13px",
    marginTop: "7px",
  },
  card: {
    background: "white",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    marginBottom: "20px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "16px",
    marginBottom: "22px",
  },
  statNumber: {
    fontSize: "27px",
    fontWeight: "bold",
    color: "#1769A8",
    marginTop: "12px",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "bold",
    marginBottom: "7px",
  },
  input: {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #D5DEE8",
    borderRadius: "7px",
    boxSizing: "border-box",
    marginBottom: "15px",
    fontSize: "14px",
  },
  button: {
    padding: "11px 17px",
    background: "#1769A8",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "bold",
    marginRight: "8px",
    marginTop: "5px",
  },
  secondaryButton: {
    padding: "10px 15px",
    background: "#E7F0F8",
    color: "#1769A8",
    border: "1px solid #B8D0E5",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  tableWrap: {
    width: "100%",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "550px",
    fontSize: "13px",
  },
  th: {
    textAlign: "left",
    padding: "12px",
    background: "#E3EFF9",
    color: "#123B63",
    borderBottom: "1px solid #D5DEE8",
  },
  td: {
    padding: "12px",
    borderBottom: "1px solid #D5DEE8",
  },
  message: {
    padding: "12px",
    borderRadius: "7px",
    background: "#E7F0F8",
    color: "#23415F",
    marginTop: "14px",
    fontSize: "13px",
  },
  select: {
    width: "100%",
    padding: "10px",
    borderRadius: "7px",
    border: "1px solid #D5DEE8",
    marginBottom: "18px",
  },
};

function StatCard({ title, value, note }) {
  return (
    <div style={styles.card}>
      <div style={{ color: "#718096", fontSize: "13px" }}>
        {title}
      </div>

      <div style={styles.statNumber}>
        {value}
      </div>

      {note && (
        <div
          style={{
            color: "#718096",
            fontSize: "12px",
            marginTop: "6px",
          }}
        >
          {note}
        </div>
      )}
    </div>
  );
}
function App() {
  const [page, setPage] = useState("Dashboard");
  const [language, setLanguage] = useState("English");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const syncLock = useRef(false);

  const [searchCard, setSearchCard] = useState("");
  const [beneficiary, setBeneficiary] = useState(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [riceQty, setRiceQty] = useState("0");
  const [wheatQty, setWheatQty] = useState("0");
  const [distributionMessage, setDistributionMessage] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [requestSection, setRequestSection] = useState("");
  const [groceryRequests, setGroceryRequests] = useState([]);
const [groceryMessage, setGroceryMessage] = useState("");
const [groceryLoading, setGroceryLoading] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [riceSupplyQty, setRiceSupplyQty] = useState("");
  const [wheatSupplyQty, setWheatSupplyQty] = useState("");
  const [showStockCalendar, setShowStockCalendar] = useState(false);

const [calendarMonth, setCalendarMonth] = useState(
  () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
);

const [selectedCalendarDate, setSelectedCalendarDate] = useState(
  () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  }
);

  const [stockHistoryRecords, setStockHistoryRecords] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("stockHistory") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [fraudAlerts, setFraudAlerts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("fraudAlerts") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const t = (key) => translations[language]?.[key] || key;
  useEffect(() => {
  if (page === "Entitlement" && authenticated && beneficiary) {
    const timer = setTimeout(() => {
      setPage("Ration Distribution");
    }, 3000);

    return () => clearTimeout(timer);
  }
}, [page, authenticated, beneficiary]);
  // Load Grocery Benefit requests from backend
async function loadGroceryRequests() {
  try {
    setGroceryLoading(true);

    const response = await fetch(
      `${API_URL}/api/grocery-benefit-requests`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Could not load requests.");
    }

    setGroceryRequests(result.requests || []);
  } catch (error) {
    console.error("Grocery request loading error:", error);
    setGroceryMessage("Unable to load Grocery Benefit requests.");
  } finally {
    setGroceryLoading(false);
  }
}

// Submit Grocery Benefit request
async function submitGroceryRequest() {
  if (!beneficiary) {
    setGroceryMessage(
      "Please search and select a customer first."
    );
    return;
  }

  try {
    setGroceryLoading(true);
    setGroceryMessage("");

    const response = await fetch(
      `${API_URL}/api/grocery-benefit-requests`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shopkeeperName: "Demo Shopkeeper",
          beneficiaryId: beneficiary.card,
          beneficiaryName: beneficiary.name,
          requestType: "Grocery Benefit",
        }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Request failed.");
    }

    setGroceryMessage(
      "Grocery Benefit request submitted successfully!"
    );

    await loadGroceryRequests();

  } catch (error) {
    console.error("Grocery request submission error:", error);

    setGroceryMessage(
      error.message || "Could not submit request."
    );
  } finally {
    setGroceryLoading(false);
  }
}

  const pendingTransactions = useMemo(
    () =>
      transactions.filter(
        (transaction) =>
          transaction.status === "Pending Offline" ||
          transaction.status === "Pending Sync"
      ),
    [transactions]
  );

  // Keep the connection status updated.
  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Load saved transactions from IndexedDB.
  useEffect(() => {
    let active = true;

    async function loadTransactions() {
      try {
        const saved = await getOfflineTransactions();

        console.log("TOTAL SAVED TRANSACTIONS:", saved.length);
        console.log("SAVED TRANSACTION DATA:", saved);

        if (active) {
          setTransactions(saved || []);
        }
      } catch (error) {
        console.error("Transaction loading error:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTransactions();

    return () => {
      active = false;
    };
  }, []);

  // Synchronize locally saved transactions with the backend.
  async function syncTransactions() {
    if (!navigator.onLine) {
      setSyncMessage(
        "You are offline. Transactions remain saved on this device."
      );
      return;
    }

    if (syncLock.current) return;

    const pending = transactions.filter(
      (transaction) =>
        transaction.status === "Pending Offline" ||
        transaction.status === "Pending Sync"
    );

    if (pending.length === 0) {
      setSyncMessage("There are no pending transactions to sync.");
      return;
    }

    syncLock.current = true;
    setSyncing(true);
    setSyncMessage("");

    try {
      console.log("SENDING TO BACKEND:", pending);
      console.log("PENDING COUNT:", pending.length);

      const response = await fetch(
        `${API_URL}/api/transactions/sync`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            transactions: pending,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const result = await response.json();

      if (!result.success || !Array.isArray(result.syncedIds)) {
        throw new Error("Invalid sync response from server.");
      }

      const syncedIds = new Set(result.syncedIds.map(String));

      const updatedTransactions = await Promise.all(
        transactions.map(async (transaction) => {
          if (syncedIds.has(String(transaction.id))) {
            const updated = {
              ...transaction,
              status: "Synced",
            };

            await saveOfflineTransaction(updated);
            return updated;
          }

          return transaction;
        })
      );

      setTransactions(updatedTransactions);

      setSyncMessage(
        `${syncedIds.size} transaction(s) synchronized successfully.`
      );
    } catch (error) {
      console.error("Transaction sync error:", error);

      setSyncMessage(
        "Sync failed: " + (error?.message || String(error))
      );
    } finally {
      syncLock.current = false;
      setSyncing(false);
    }
  }

  // Automatically try syncing when internet becomes available.
  useEffect(() => {
    if (online && !loading && pendingTransactions.length > 0) {
      syncTransactions();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, loading, pendingTransactions.length]);
    // Search for the demo beneficiary.
  function handleSearch(event) {
    event.preventDefault();

    setSearchMessage("");
    setBeneficiary(null);
    setAuthenticated(false);

    if (searchCard.trim().toUpperCase() === DEMO_BENEFICIARY.card) {
      setBeneficiary(DEMO_BENEFICIARY);
      setSearchMessage("Customer found successfully.");
      setPage("Authentication");
    } else {
      setSearchMessage(
        "Customer not found. Try demo card RC1001."
      );
    }
  }

  // Verify the device user with fingerprint or face authentication.
  async function handleAuthentication(event, method) {
    event?.preventDefault();

    if (!beneficiary) {
      setSearchMessage("Search for a customer first.");
      return;
    }

    const selectedBiometry =
      method === "fingerprint"
        ? BiometryType.FINGERPRINT
        : BiometryType.FACE_AUTHENTICATION;

    try {
      const availability = await NativeBiometric.isAvailable();

      if (!availability.isAvailable) {
        setAuthenticated(false);
        setSearchMessage(
          "Biometric authentication is not available. Enroll a fingerprint or face on your phone."
        );
        return;
      }

      await NativeBiometric.verifyIdentity({
        reason: "Verify device identity",
        title:
          method === "fingerprint"
            ? "Fingerprint Authentication"
            : "Face Recognition",
        subtitle: "Confirm your identity",
        description: "Authenticate to continue",
        negativeButtonText: "Cancel",
        maxAttempts: 3,
        allowedBiometryTypes: [selectedBiometry],
      });

      setAuthenticated(true);
      setSearchMessage("Device biometric verification successful!");
      setPage("Entitlement");
    } catch (error) {
      console.error("Biometric verification error:", error);
      setAuthenticated(false);
      setSearchMessage(
        "Biometric verification failed or is unavailable. Try the other method or enroll it in your phone settings."
      );
    }
  }

  // Save ration distribution locally before synchronization.
  async function handleDistribution(event) {
    event.preventDefault();
    setDistributionMessage("");

    if (!beneficiary || !authenticated) {
      setDistributionMessage(
        "Please authenticate the customer first."
      );
      return;
    }

    const rice = Number(riceQty);
    const wheat = Number(wheatQty);

    if (
      !Number.isFinite(rice) ||
      !Number.isFinite(wheat) ||
      rice < 0 ||
      wheat < 0 ||
      rice > beneficiary.riceEntitlement ||
      wheat > beneficiary.wheatEntitlement ||
      (rice === 0 && wheat === 0)
    ) {
      setDistributionMessage(
        "Enter valid quantities. Maximum demo entitlement: 20 kg rice and 10 kg wheat."
      );
      return;
    }

    const availableRice = Number(
      localStorage.getItem("riceStock") ?? 500
    );

    const availableWheat = Number(
      localStorage.getItem("wheatStock") ?? 300
    );

    if (rice > availableRice || wheat > availableWheat) {
      setDistributionMessage("Insufficient stock available!");
      return;
    }

    const transaction = {
      id: "TXN" + Date.now(),
      beneficiary: beneficiary.name,
      card: beneficiary.card,
      rice,
      wheat,
      status: online ? "Pending Sync" : "Pending Offline",
      date: new Date().toLocaleString(),
    };

    try {
      // Save locally first, whether online or offline.
      await saveOfflineTransaction(transaction);

      // Deduct distributed ration from available stock.
      localStorage.setItem(
        "riceStock",
        String(availableRice - rice)
      );

      localStorage.setItem(
        "wheatStock",
        String(availableWheat - wheat)
      );

      // Record ration distribution in stock history.
      let existingStockHistory = [];

      try {
        const savedHistory = JSON.parse(
          localStorage.getItem("stockHistory") || "[]"
        );

        if (Array.isArray(savedHistory)) {
          existingStockHistory = savedHistory;
        }
      } catch {
        existingStockHistory = [];
      }

      const updatedStockHistory = [
        {
          id: transaction.id,
          date: transaction.date,
          activity: "Distributed",
          rice: -rice,
          wheat: -wheat,
        },
        ...existingStockHistory,
      ];

      localStorage.setItem(
        "stockHistory",
        JSON.stringify(updatedStockHistory)
      );

      setStockHistoryRecords(updatedStockHistory);

      setTransactions((previous) => [
        transaction,
        ...previous,
      ]);

      setDistributionMessage(
        online
          ? "Saved locally. Starting server synchronization..."
          : "Saved safely on this device while offline."
      );

      setReceipt(transaction);
      setRiceQty("0");
      setWheatQty("0");
      setPage("Receipt");
    } catch (error) {
      console.error("Transaction sync error:", error);

      setSyncMessage(
        "Synchronization failed: " +
          (error?.message || String(error))
      );
    }
  }

  function handleGovernmentRiceSupply(event) {
  event.preventDefault();

  const rice = Number(riceSupplyQty);
  const wheat = Number(wheatSupplyQty);

  if (
    riceSupplyQty === "" ||
    wheatSupplyQty === "" ||
    !Number.isFinite(rice) ||
    !Number.isFinite(wheat) ||
    rice < 0 ||
    wheat < 0 ||
    (rice === 0 && wheat === 0)
  ) {
    window.alert("Enter valid rice or wheat quantities.");
    return;
  }

  const currentRice = Number(localStorage.getItem("riceStock") ?? 500);
  const currentWheat = Number(localStorage.getItem("wheatStock") ?? 300);

  const entry = {
    id: "GOV-SUPPLY-" + Date.now(),
    date: new Date().toLocaleString(),
    activity: "Received from Government",
    rice,
    wheat,
  };

  const updatedHistory = [entry, ...stockHistoryRecords];

  localStorage.setItem("riceStock", String(currentRice + rice));
  localStorage.setItem("wheatStock", String(currentWheat + wheat));
  localStorage.setItem("stockHistory", JSON.stringify(updatedHistory));

  setStockHistoryRecords(updatedHistory);
  setRiceSupplyQty("");
  setWheatSupplyQty("");

  window.alert("Government supply recorded successfully.");
}
  function reportSuspiciousCustomer() {
    if (!beneficiary) return;

    const confirmed = window.confirm(
      "Report this customer for verification? This is only a suspicion report, not proof that the customer is fake."
    );

    if (!confirmed) return;

    const alertRecord = {
      id: "ALERT-" + Date.now(),
      customer: beneficiary.name,
      card: beneficiary.card,
      date: new Date().toLocaleString(),
      message:
        "This customer has been reported for verification. Please verify with authorized records.",
    };

    const updatedAlerts = [alertRecord, ...fraudAlerts];

    setFraudAlerts(updatedAlerts);
    localStorage.setItem("fraudAlerts", JSON.stringify(updatedAlerts));

    window.alert(
      "Suspicious customer report saved on this device. Area-wide notifications are not connected yet."
    );
  }

  const totalRiceReceived = stockHistoryRecords
    .filter((item) => item.activity === "Received from Government")
    .reduce((total, item) => total + Number(item.rice || 0), 0);

  const totalRiceDistributed = stockHistoryRecords
    .filter((item) => item.activity === "Distributed")
    .reduce((total, item) => total + Math.abs(Number(item.rice || 0)), 0);

  const currentRiceBalance = Number(
    localStorage.getItem("riceStock") ?? 500
  );
    function renderGovernmentRiceHistory() {
    return (
      <>
        <div style={styles.grid}>
          <StatCard
            title={t("Government Rice Supply")}
            value={`${totalRiceReceived} kg`}
          />
          <StatCard
            title={t("Rice Distributed (kg)")}
            value={`${totalRiceDistributed} kg`}
          />
          <StatCard
            title={t("Remaining Rice (kg)")}
            value={`${currentRiceBalance} kg`}
          />
        </div>

        <div style={styles.card}>
          <h3 style={{ marginTop: 0 }}>
            {t("Record Government Supply")}
          </h3>

      <form onSubmit={handleGovernmentRiceSupply}>
  <label style={styles.label}>
    {t("Rice Received (kg)")}
  </label>

  <input
    style={styles.input}
    type="number"
    min="0"
    step="0.1"
    value={riceSupplyQty}
    onChange={(event) => setRiceSupplyQty(event.target.value)}
    placeholder="Enter rice quantity received from government"
  />

  <label style={styles.label}>
    Wheat Received (kg)
  </label>

  <input
    style={styles.input}
    type="number"
    min="0"
    step="0.1"
    value={wheatSupplyQty}
    onChange={(event) => setWheatSupplyQty(event.target.value)}
    placeholder="Enter wheat quantity received from government"
  />

  <button style={styles.button} type="submit">
    {t("Record Government Supply")}
  </button>
</form>
             
        </div>

        <div style={styles.card}>
          <h3 style={{ marginTop: 0 }}>
            {t("Supply History")}
          </h3>

          {stockHistoryRecords.length === 0 ? (
            <p>{t("No transactions available yet.")}</p>
          ) : (
            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>{t("Date")}</th>
                    <th style={styles.th}>Activity</th>
                    <th style={styles.th}>{t("Rice (kg)")}</th>
                  </tr>
                </thead>

                <tbody>
                  {stockHistoryRecords.map((item) => (
                    <tr key={item.id}>
                      <td style={styles.td}>{item.date}</td>
                      <td style={styles.td}>{t(item.activity)}</td>
                      <td style={styles.td}>
                        {item.activity === "Distributed"
                          ? Math.abs(Number(item.rice || 0))
                          : Number(item.rice || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </>
    );
  }

  function renderCustomerDetails() {
    if (!beneficiary) return null;

    return (
      <div
        style={{
          ...styles.card,
          borderLeft: "4px solid #1769A8",
        }}
      >
        <h3 style={{ marginTop: 0 }}>
          {t("Customer Details")}
        </h3>

        <p>
          <strong>{t("Name")}:</strong> {beneficiary.name}
        </p>

        <p>
          <strong>{t("Ration Card Number")}:</strong>{" "}
          {beneficiary.card}
        </p>

        <p>
          <strong>{t("Family")}:</strong> {beneficiary.family}
        </p>

        <p>
          <strong>{t("Village")}:</strong> {beneficiary.village}
        </p>
      </div>
    );
  }

  function renderSearch() {
    return (
      <>
        <div style={styles.card}>
          <h3 style={{ marginTop: 0 }}>
            {t("Search Customer")}
          </h3>

          <form onSubmit={handleSearch}>
            <label style={styles.label}>
              {t("Ration Card Number")}
            </label>

            <input
              style={styles.input}
              value={searchCard}
              onChange={(event) =>
                setSearchCard(event.target.value)
              }
              placeholder="RC1001"
            />

            <button style={styles.button} type="submit">
              {t("Search")}
            </button>
          </form>

          {searchMessage && (
            <div style={styles.message}>
              {t(searchMessage)}
            </div>
          )}
        </div>

        {renderCustomerDetails()}
      </>
    );
  }


function renderDashboard() {
  const dashboardCard = {
    background: "#FFFFFF",
    border: "1px solid #17191F",
    borderRadius: "14px",
    padding: "24px",
    textAlign: "center",
    boxShadow: "0 3px 10px rgba(46,125,50,0.08)",
  };

  const dashboardButton = {
    background: "#1769A8",
    color: "#FFFFFF",
    border: "none",
    padding: "10px 20px",
    borderRadius: "7px",
    cursor: "pointer",
    marginTop: "12px",
  };

  return (
    <>
      {/* Welcome Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, #1769A8, #3C8DCA)",
          color: "#FFFFFF",
          padding: "35px 20px",
          borderRadius: "14px",
          textAlign: "center",
          marginBottom: "25px",
        }}
      >
        <h2>Welcome to Smart Ration System 👋</h2>
        <p>Your ration services in one place</p>
      </div>

      {/* Dashboard Overview */}
      <h2 style={{ color: "#123B63" }}>
        Dashboard Overview
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "20px",
          marginBottom: "25px",
        }}
      >
        <div style={dashboardCard}>
          <h2>👥</h2>
          <h3>Total Customers</h3>
          <h2 style={{ color: "#1769A8" }}>1</h2>
          <p>Registered demo customer</p>
          <button
            style={dashboardButton}
            onClick={() => setPage("Customer Search")}
          >
            View Details →
          </button>
        </div>

        <div style={dashboardCard}>
          <h2>📋</h2>
          <h3>Transactions</h3>
          <h2 style={{ color: "#1769A8" }}>
            {transactions.length}
          </h2>
          <p>Monitor ration distribution</p>
          <button
            style={dashboardButton}
            onClick={() => setPage("Transactions")}
          >
            View History →
          </button>
        </div>

        <div style={dashboardCard}>
          <h2>🔄</h2>
          <h3>Pending Transactions</h3>
          <h2 style={{ color: "#1769A8" }}>
            {pendingTransactions.length}
          </h2>
          <p>Awaiting server synchronization</p>
          <button
            style={dashboardButton}
            onClick={() => setPage("Pending Transactions")}
          >
            View Status →
          </button>
        </div>

        <div style={dashboardCard}>
          <h2>🌐</h2>
          <h3>Connection Status</h3>
          <h2 style={{ color: online ? "#1769A8" : "#D32F2F" }}>
            {online ? "Online" : "Offline"}
          </h2>
          <p>Live browser connection status</p>
        </div>
      </div>

      {/* Welcome and Quick Actions */}
      <div style={styles.card}>
        <h3>Welcome, Shopkeeper!</h3>

        <p>
          Search customers, verify identity, check entitlement,
          distribute ration, and view saved transactions.
        </p>

        <p style={styles.muted}>
          Demo customer card: <strong>RC1001</strong>
        </p>

        <button
          style={styles.button}
          onClick={() => setPage("Customer Search")}
        >
          Search Customer
        </button>

        <button
          style={styles.secondaryButton}
          onClick={() => setPage("Ration Distribution")}
        >
          Ration Distribution
        </button>
      </div>

      {/* Government Rice History */}
      <div style={styles.card}>
        <h3>Government Rice History</h3>

        <p>
          Government Rice Supply: <strong>{totalRiceReceived} kg</strong>
          {" | "}
          Rice Distributed: <strong>{totalRiceDistributed} kg</strong>
          {" | "}
          Remaining Rice: <strong>{currentRiceBalance} kg</strong>
        </p>

        <button
          style={styles.button}
          onClick={() => setPage("Government Rice History")}
        >
          Supply History →
        </button>
      </div>

      {/* Security Alerts */}
      <div style={styles.card}>
        <h3>🔔 Security Alerts</h3>

        <p style={styles.muted}>
          Area alert preview (this device only)
        </p>

        {fraudAlerts.length === 0 ? (
          <p>No security alerts.</p>
        ) : (
          fraudAlerts.slice(0, 5).map((alertItem) => (
            <div
              key={alertItem.id}
              style={{
                ...styles.message,
                background: "#FFF4E5",
                color: "#8A4B08",
              }}
            >
              <strong>{alertItem.customer}</strong>{" "}
              ({alertItem.card}) — {alertItem.date}

              <p style={{ marginBottom: 0 }}>
                {t(alertItem.message)}
              </p>
            </div>
          ))
        )}
      </div>
    </>
  );
}

  function renderAuthentication() {
    return (
      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>
          {t("Customer Authentication")}
        </h3>

        {beneficiary ? (
          <>
            <p>
              {t("Customer")}:{" "}
              <strong>{beneficiary.name}</strong>
            </p>

            <p>
              {t("Ration Card Number")}:{" "}
              <strong>{beneficiary.card}</strong>
            </p>

            <p style={styles.muted}>
              Choose a biometric method to continue.
            </p>

            <button
              style={styles.button}
              onClick={() =>
                handleAuthentication(null, "fingerprint")
              }
            >
              🔐 Verify with Fingerprint
            </button>

            <button
              style={styles.secondaryButton}
              onClick={() =>
                handleAuthentication(null, "face")
              }
            >
              😊 Verify with Face Recognition
            </button>

            <button
              style={{
                ...styles.secondaryButton,
                marginTop: "12px",
              }}
              onClick={reportSuspiciousCustomer}
            >
              ⚠️ {t("Report Suspicious Customer")}
            </button>

            <p style={styles.muted}>
              Device biometrics verify the device user; they do
              not independently verify the ration-card holder.
            </p>

            {authenticated && (
              <div style={styles.message}>
                {t("Customer authenticated successfully.")}
              </div>
            )}
          </>
        ) : (
          <p>{t("Search for a customer first.")}</p>
        )}
      </div>
    );
  }
    function renderEntitlement() {
    return (
      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>
          {t("Monthly Entitlement")}
        </h3>

        {beneficiary ? (
          <>
            <p>
              <strong>{t("Customer")}:</strong>{" "}
              {beneficiary.name}
            </p>

            <p>
              <strong>{t("Ration Card Number")}:</strong>{" "}
              {beneficiary.card}
            </p>

            <div style={styles.grid}>
              <StatCard
                title={t("Rice Entitlement")}
                value={`${beneficiary.riceEntitlement} kg`}
              />

              <StatCard
                title={t("Wheat Entitlement")}
                value={`${beneficiary.wheatEntitlement} kg`}
              />
            </div>
          </>
        ) : (
          <p>{t("Search for a customer first.")}</p>
        )}
      </div>
    );
  }

  function renderDistribution() {
    return (
      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>
          {t("Ration Distribution")}
        </h3>

        {beneficiary ? (
          <>
            <p>
              <strong>{t("Customer")}:</strong>{" "}
              {beneficiary.name}
            </p>

            <p>
              <strong>{t("Ration Card Number")}:</strong>{" "}
              {beneficiary.card}
            </p>

            <p>
              <strong>{t("Authentication")}:</strong>{" "}
              {authenticated
                ? t("Verified")
                : t("Not verified")}
            </p>

            <form onSubmit={handleDistribution}>
              <label style={styles.label}>
                {t("Rice Quantity (kg)")}
              </label>

              <input
                style={styles.input}
                type="number"
                min="0"
                max={beneficiary.riceEntitlement}
                step="0.1"
                value={riceQty}
                onChange={(event) =>
                  setRiceQty(event.target.value)
                }
              />

              <label style={styles.label}>
                {t("Wheat Quantity (kg)")}
              </label>

              <input
                style={styles.input}
                type="number"
                min="0"
                max={beneficiary.wheatEntitlement}
                step="0.1"
                value={wheatQty}
                onChange={(event) =>
                  setWheatQty(event.target.value)
                }
              />

              <button style={styles.button} type="submit">
                {t("Save Distribution")}
              </button>
            </form>
          </>
        ) : (
          <p>{t("Search for a customer first.")}</p>
        )}

        {distributionMessage && (
          <div style={styles.message}>
            {t(distributionMessage)}
          </div>
        )}
      </div>
    );
  }

  function renderTransactions(list = transactions) {
    const approvedGroceryRequests = groceryRequests.filter(
      (item) =>
        item.status === "Approved" &&
        Number(item.approvedAmount) > 0
    );

    const totalGroceryAmount = approvedGroceryRequests.reduce(
      (total, item) => total + Number(item.approvedAmount),
      0
    );

    return (
      <div style={styles.card}>
        <div style={styles.topbar}>
          <h3 style={{ margin: 0 }}>
            {t("Transaction History")}
          </h3>

          <button
            style={styles.button}
            onClick={syncTransactions}
            disabled={
              !online ||
              syncing ||
              pendingTransactions.length === 0
            }
          >
            {syncing ? t("Syncing...") : t("Sync Now")}
          </button>
        </div>

        {syncMessage && (
          <div style={styles.message}>
            {syncMessage}
          </div>
        )}
<div style={styles.card}>
  <h3>Grocery Money Transactions</h3>

  <h2 style={{ color: "#1769A8" }}>
    Total Approved Amount: ₹{totalGroceryAmount.toFixed(2)}
  </h2>

  <p>
    Total Approved Transactions: {approvedGroceryRequests.length}
  </p>
</div>
<div style={styles.card}>
  <h3>Grocery Money History</h3>

  {approvedGroceryRequests.length === 0 ? (
    <p>No approved grocery money transactions available yet.</p>
  ) : (
    <div style={styles.tableWrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Beneficiary</th>
            <th style={styles.th}>Ration Card</th>
            <th style={styles.th}>Amount (₹)</th>
            <th style={styles.th}>Approval Date</th>
          </tr>
        </thead>

        <tbody>
          {approvedGroceryRequests.map((item) => (
            <tr key={item.requestId}>
              <td style={styles.td}>
                {item.beneficiaryName}
              </td>

              <td style={styles.td}>
                {item.beneficiaryId}
              </td>

              <td style={styles.td}>
                ₹{Number(item.approvedAmount).toFixed(2)}
              </td>

              <td style={styles.td}>
                {item.approvedAt
                  ? new Date(item.approvedAt).toLocaleString()
                  : "Date unavailable"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>
        {loading ? (
          <p>{t("Loading saved transactions...")}</p>
        ) : list.length === 0 ? (
          <p>{t("No transactions available yet.")}</p>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>
                    {t("Transaction ID")}
                  </th>

                  <th style={styles.th}>
                    {t("Customer")}
                  </th>

                  <th style={styles.th}>
                    {t("Card Number")}
                  </th>

                  <th style={styles.th}>
                    {t("Rice (kg)")}
                  </th>

                  <th style={styles.th}>
                    {t("Wheat (kg)")}
                  </th>

                  <th style={styles.th}>
                    {t("Status")}
                  </th>

                  <th style={styles.th}>
                    {t("Date")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {list.map((transaction) => (
                  <tr key={transaction.id}>
                    <td style={styles.td}>
                      {transaction.id}
                    </td>

                    <td style={styles.td}>
                      {transaction.beneficiary}
                    </td>

                    <td style={styles.td}>
                      {transaction.card}
                    </td>

                    <td style={styles.td}>
                      {transaction.rice}
                    </td>

                    <td style={styles.td}>
                      {transaction.wheat}
                    </td>

                    <td style={styles.td}>
                      {t(transaction.status)}
                    </td>

                    <td style={styles.td}>
                      {transaction.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }
    function renderPendingTransactions() {
    return (
      <>
        <div style={styles.card}>
          <h3 style={{ marginTop: 0 }}>
            {t("Pending Transactions")}
          </h3>

          <p>
            {t("Saved in this browser")}.{" "}
            {t("Awaiting server sync")}.
          </p>

          <p>
            <strong>{t("Pending Transactions")}:</strong>{" "}
            {pendingTransactions.length}
          </p>

          <button
            style={styles.button}
            onClick={syncTransactions}
            disabled={!online || syncing}
          >
            {syncing ? t("Syncing...") : t("Sync Now")}
          </button>

          {syncMessage && (
            <div style={styles.message}>
              {syncMessage}
            </div>
          )}
        </div>

        {renderTransactions(pendingTransactions)}
      </>
    );
  }

  // Retained for compatibility with the existing app.
  // The actual Stock page is rendered using the Stock component.
  function renderStock() {
    return (
      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>
          {t("Shop Stock")}
        </h3>

        <p>Stock management module is not connected yet.</p>

        <p style={styles.muted}>
          A backend stock database and stock APIs are required
          to enable this module.
        </p>
      </div>
    );
  }

  function handleLogout() {
    const confirmed = window.confirm(
      "Are you sure you want to log out?"
    );

    if (!confirmed) return;

    setAuthenticated(false);
    setBeneficiary(null);
    setSearchCard("");
    setSearchMessage("");
    setDistributionMessage("");
    setReceipt(null);
    setRequestSection("");
    setPage("Authentication");
  }

  function renderSettings() {
    const sectionStyle = {
      padding: "20px",
      border: "1px solid #E8E1ED",
      borderRadius: "14px",
      background: "#FFFFFF",
      minWidth: 0,
    };

    const headingStyle = {
      margin: "0 0 8px",
      color: "#493653",
      fontSize: "16px",
      fontWeight: 700,
    };

    const descriptionStyle = {
      color: "#718096",
      fontSize: "13px",
      lineHeight: 1.6,
      margin: "6px 0 14px",
    };

    const gridStyle = {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
      gap: "16px",
      marginTop: "18px",
    };

    return (
      <div style={{ ...styles.card, padding: "24px" }}>
        <div style={{ marginBottom: "24px" }}>
          <h2
            style={{
              margin: "0 0 8px",
              color: "#493653",
              fontSize: "25px",
            }}
          >
            ⚙️ Settings
          </h2>

          <p
            style={{
              color: "#718096",
              fontSize: "14px",
              margin: 0,
            }}
          >
            Manage your language, account, notifications and app preferences.
          </p>
        </div>

        <div
          style={{
            ...sectionStyle,
            background: "#FBF8FD",
            borderColor: "#DCD0E8",
          }}
        >
          <h3 style={headingStyle}>🌐 Language</h3>

          <p style={descriptionStyle}>
            Select the language you want to use throughout the application.
          </p>

          <label style={styles.label}>
            Choose application language
          </label>

          <select
            style={{ ...styles.select, maxWidth: "360px" }}
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            {languages.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <p
            style={{
              color: "#718096",
              fontSize: "12px",
              marginBottom: 0,
            }}
          >
            Current language: <strong>{language}</strong>
          </p>
        </div>

        <div style={gridStyle}>
          <div style={sectionStyle}>
  <h3 style={headingStyle}>📅 Stock Calendar</h3>

  <p style={descriptionStyle}>
    View daily government stock received, ration distributed,
    and remaining rice and wheat.
  </p>

  <button
    style={styles.button}
    onClick={() => setShowStockCalendar((current) => !current)}
  >
    {showStockCalendar ? "Hide Stock Calendar" : "Open Stock Calendar"}
  </button>
</div>
          <div style={sectionStyle}>
            <h3 style={headingStyle}>👤 My Account</h3>

            <p style={descriptionStyle}>
              View the shopkeeper account currently used in this demo.
            </p>

            <p style={{ margin: "8px 0", fontSize: "14px" }}>
              <strong>Account:</strong> {t("Demo Shopkeeper")}
            </p>

            <p
              style={{
                color: "#718096",
                fontSize: "12px",
                marginBottom: 0,
              }}
            >
              Demo account information. Real profile editing is not connected yet.
            </p>
          </div>

          <div style={sectionStyle}>
            <h3 style={headingStyle}>📩 Complaints & Support</h3>

            <p style={descriptionStyle}>
              Open shop-related requests, registration and approval options.
            </p>

            <button
              style={styles.button}
              onClick={() => setPage("Complaints & Requests")}
            >
              Open Complaints & Requests →
            </button>
          </div>

          <div style={sectionStyle}>
            <h3 style={headingStyle}>🔔 Notifications</h3>

            <p style={descriptionStyle}>
              Choose whether you want the app notification preference enabled.
            </p>

            <p style={{ fontSize: "14px", margin: "8px 0 14px" }}>
              Status:{" "}
              <strong>
                {notificationsEnabled ? "ON" : "OFF"}
              </strong>
            </p>

            <button
              style={styles.secondaryButton}
              onClick={() =>
                setNotificationsEnabled((current) => !current)
              }
            >
              {notificationsEnabled ? "Turn OFF" : "Turn ON"}
            </button>

            <p
              style={{
                color: "#718096",
                fontSize: "12px",
                marginBottom: 0,
              }}
            >
              This saves an app preference. Push notifications are not connected yet.
            </p>
          </div>

          <div style={sectionStyle}>
            <h3 style={headingStyle}>🔐 Security & Privacy</h3>

            <p style={descriptionStyle}>
              Understand how device verification works in this application.
            </p>

            <p
              style={{
                color: "#718096",
                fontSize: "13px",
                lineHeight: 1.6,
                marginBottom: 0,
              }}
            >
              Fingerprint or face verification uses your device's biometric
              authentication. It does not independently verify a ration beneficiary.
            </p>
          </div>

          <div style={sectionStyle}>
            <h3 style={headingStyle}>ℹ️ App Information</h3>

            <p style={descriptionStyle}>
              Check the current application and connection details.
            </p>

            <p style={{ fontSize: "14px", margin: "8px 0" }}>
              <strong>Application:</strong> Smart Ration Management System
            </p>

            <p style={{ fontSize: "14px", margin: "8px 0" }}>
              <strong>Connection:</strong>{" "}
              {online ? "Online" : "Offline"}
            </p>

            <p style={{ fontSize: "14px", margin: "8px 0 0" }}>
              <strong>Storage:</strong> Browser IndexedDB
            </p>
          </div>
        </div>
        <div style={{ ...sectionStyle, marginTop: "20px" }}>
  <h3 style={headingStyle}>💰 Grocery Benefit Amount History</h3>

  {(() => {
    const approved = groceryRequests.filter(
      (item) =>
        item.status === "Approved" &&
        Number(item.approvedAmount) > 0
    );

    const total = approved.reduce(
      (sum, item) => sum + Number(item.approvedAmount),
      0
    );

    return (
      <>
        <h2 style={{ color: "#1769A8" }}>
          Total Approved Amount: ₹{total.toFixed(2)}
        </h2>

        <p>
          Total Transactions: {approved.length}
        </p>

        {approved.length === 0 ? (
          <p>No approved grocery transactions available yet.</p>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Beneficiary</th>
                  <th style={styles.th}>Ration Card</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Approval Date</th>
                </tr>
              </thead>

              <tbody>
                {approved.map((item) => (
                  <tr key={item.requestId}>
                    <td style={styles.td}>{item.beneficiaryName}</td>
                    <td style={styles.td}>{item.beneficiaryId}</td>
                    <td style={styles.td}>
                      ₹{Number(item.approvedAmount).toFixed(2)}
                    </td>
                    <td style={styles.td}>
                      {item.approvedAt
                        ? new Date(item.approvedAt).toLocaleString()
                        : "Date unavailable"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </>
    );
  })()}
</div>
{showStockCalendar && (
  <div style={{ ...sectionStyle, marginTop: "20px" }}>
    <h3 style={headingStyle}>📅 Monthly Stock Calendar</h3>

    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "10px",
      marginBottom: "16px",
    }}>
      <button
        style={styles.secondaryButton}
        onClick={() =>
          setCalendarMonth((current) =>
            new Date(current.getFullYear(), current.getMonth() - 1, 1)
          )
        }
      >
        ← Previous
      </button>

      <strong>
        {calendarMonth.toLocaleString("en-IN", {
          month: "long",
          year: "numeric",
        })}
      </strong>

      <button
        style={styles.secondaryButton}
        onClick={() =>
          setCalendarMonth((current) =>
            new Date(current.getFullYear(), current.getMonth() + 1, 1)
          )
        }
      >
        Next →
      </button>
    </div>

    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
      gap: "6px",
      textAlign: "center",
    }}>
      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
        <strong key={day} style={{ padding: "8px 0", fontSize: "12px" }}>
          {day}
        </strong>
      ))}

      {Array.from({
        length: new Date(
          calendarMonth.getFullYear(),
          calendarMonth.getMonth(),
          1
        ).getDay(),
      }).map((_, index) => (
        <div key={`empty-${index}`} />
      ))}

      {Array.from({
        length: new Date(
          calendarMonth.getFullYear(),
          calendarMonth.getMonth() + 1,
          0
        ).getDate(),
      }).map((_, index) => {
        const day = index + 1;
        const dateKey = `${calendarMonth.getFullYear()}-${String(
          calendarMonth.getMonth() + 1
        ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const hasRecords = stockHistoryRecords.some((item) => {
          const parsed = new Date(item.date);
          return !Number.isNaN(parsed.getTime()) &&
            `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}` === dateKey;
        });

        return (
          <button
            key={dateKey}
            onClick={() => setSelectedCalendarDate(dateKey)}
            style={{
              padding: "12px 2px",
              borderRadius: "8px",
              border: selectedCalendarDate === dateKey
                ? "2px solid #1769A8"
                : "1px solid #E8E1ED",
              background: selectedCalendarDate === dateKey
                ? "#F3E5F0"
                : hasRecords ? "#F7F0FA" : "#FFFFFF",
              color: "#123B63",
              cursor: "pointer",
            }}
          >
            {day}
            {hasRecords && (
              <div style={{ color: "#1769A8", fontSize: "10px" }}>●</div>
            )}
          </button>
        );
      })}
    </div>

    <h4 style={{ marginTop: "20px" }}>
      Details: {selectedCalendarDate}
    </h4>

    {(() => {
      const dailyRecords = stockHistoryRecords.filter((item) => {
        const parsed = new Date(item.date);
        if (Number.isNaN(parsed.getTime())) return false;

        const key = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
        return key === selectedCalendarDate;
      });

      const receivedRice = dailyRecords
        .filter((item) => item.activity === "Received from Government")
        .reduce((sum, item) => sum + Number(item.rice || 0), 0);

      const receivedWheat = dailyRecords
        .filter((item) => item.activity === "Received from Government")
        .reduce((sum, item) => sum + Number(item.wheat || 0), 0);

      const distributedRice = dailyRecords
        .filter((item) => item.activity === "Distributed")
        .reduce((sum, item) => sum + Math.abs(Number(item.rice || 0)), 0);

      const distributedWheat = dailyRecords
        .filter((item) => item.activity === "Distributed")
        .reduce((sum, item) => sum + Math.abs(Number(item.wheat || 0)), 0);
        // Calculate stock balance at the end of the selected date.
const laterRecords = stockHistoryRecords.filter((item) => {
  const parsed = new Date(item.date);
  if (Number.isNaN(parsed.getTime())) return false;

  const key = `${parsed.getFullYear()}-${String(
    parsed.getMonth() + 1
  ).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;

  return key > selectedCalendarDate;
});

const laterRiceChange = laterRecords.reduce(
  (sum, item) => sum + Number(item.rice || 0),
  0
);

const laterWheatChange = laterRecords.reduce(
  (sum, item) => sum + Number(item.wheat || 0),
  0
);

const remainingRice =
  Number(localStorage.getItem("riceStock") ?? 500) - laterRiceChange;

const remainingWheat =
  Number(localStorage.getItem("wheatStock") ?? 300) - laterWheatChange;

      return (
        <>
          <p>Government received: Rice {receivedRice} kg | Wheat {receivedWheat} kg</p>
          <p>Distributed: Rice {distributedRice} kg | Wheat {distributedWheat} kg</p>
          <p>
  Remaining stock: Rice {remainingRice} kg | Wheat {remainingWheat} kg
</p>

          {dailyRecords.length === 0 ? (
            <p style={descriptionStyle}>No stock records for this date.</p>
          ) : (
            dailyRecords.map((item) => (
              <p key={item.id} style={{ fontSize: "13px" }}>
                {item.activity}: Rice {item.rice} kg, Wheat {item.wheat} kg
              </p>
            ))
          )}
        </>
      );
    })()}
  </div>
)}
        <div
          style={{
            ...sectionStyle,
            marginTop: "20px",
            borderColor: "#E8C8D0",
            background: "#FFF9FA",
          }}
        >
          <h3
            style={{
              ...headingStyle,
              color: "#A04465",
            }}
          >
            🚪 Logout
          </h3>

          <p style={descriptionStyle}>
            Sign out of the current demo session and return to the authentication page.
          </p>

          <button
            style={{
              ...styles.button,
              background: "#A04465",
            }}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    );
  }
    
function renderComplaintsRequests() {
  const requests = [
    "Shopkeeper Requests",
    "New Shop Registration",
    "Grocery Shop Approval",
    "Shop Details Update",
    "Request to Participate in Grocery Benefits",
  ];

  return (
    <div style={styles.card}>
      <h3 style={{ color: "#123B63" }}>
        Complaints & Requests
      </h3>

      <div style={styles.grid}>
        {requests.map((item) => (
          <button
            key={item}
            style={styles.secondaryButton}
            onClick={() => {
              setRequestSection(item);
              setGroceryMessage("");

              if (
                item ===
                "Request to Participate in Grocery Benefits"
              ) {
                loadGroceryRequests();
              }
            }}
          >
            {item}
          </button>
        ))}
      </div>

      {requestSection ===
        "Request to Participate in Grocery Benefits" && (
        <div style={styles.card}>
          <h3>Grocery Benefit Request</h3>

          {beneficiary ? (
            <>
              <p>Customer: {beneficiary.name}</p>
              <p>Ration Card: {beneficiary.card}</p>

              <button
                style={styles.button}
                onClick={submitGroceryRequest}
                disabled={groceryLoading}
              >
                {groceryLoading
                  ? "Please wait..."
                  : "Submit Request to Government"}
              </button>
            </>
          ) : (
            <>
              <p>Please search for a customer first.</p>
              <button
                style={styles.button}
                onClick={() => setPage("Customer Search")}
              >
                Search Customer
              </button>
            </>
          )}

          {groceryMessage && (
            <p>{groceryMessage}</p>
          )}

          <h3>Request Status</h3>

          <button
            style={styles.secondaryButton}
            onClick={loadGroceryRequests}
            disabled={groceryLoading}
          >
            Refresh Status
          </button>

          {groceryRequests.map((item) => (
            <p key={item.requestId}>
              {item.beneficiaryName} - {item.status}
            </p>
          ))}
        </div>
      )}

      {requestSection &&
        requestSection !==
          "Request to Participate in Grocery Benefits" && (
          <p>Selected: {requestSection}</p>
        )}
    </div>
  );
}
  function renderReceipt() {
    if (!receipt) {
      return (
        <div style={styles.card}>
          <h3>{t("No receipt available")}</h3>

          <button
            style={styles.button}
            onClick={() => setPage("Dashboard")}
          >
            {t("Back to Dashboard")}
          </button>
        </div>
      );
    }

    return (
      <div style={styles.card}>
        <h2>
          🍚 {t("Smart Ration Management System")}
        </h2>

        <h3>
          {t("Ration Distribution Receipt")}
        </h3>

        <hr />

        <p>
          <strong>{t("Transaction ID")}:</strong>{" "}
          {receipt.id}
        </p>

        <p>
          <strong>{t("Customer")}:</strong>{" "}
          {receipt.beneficiary}
        </p>

        <p>
          <strong>{t("Ration Card")}:</strong>{" "}
          {receipt.card}
        </p>

        <p>
          <strong>{t("Rice (kg)")}:</strong>{" "}
          {receipt.rice} kg
        </p>

        <p>
          <strong>{t("Wheat (kg)")}:</strong>{" "}
          {receipt.wheat} kg
        </p>

        <p>
          <strong>{t("Date")}:</strong>{" "}
          {receipt.date}
        </p>

        <p>
          <strong>{t("Status")}:</strong>{" "}
          {t(receipt.status)}
        </p>

        <hr />

        <h3>{t("Thank you!")}</h3>

        <button
          style={styles.button}
          onClick={() => window.print()}
        >
          {t("Print Receipt")}
        </button>

        <button
          style={styles.secondaryButton}
          onClick={() => setPage("Dashboard")}
        >
          {t("Back to Dashboard")}
        </button>
      </div>
    );
  }

  
function renderPage() {
  switch (page) {
    case "Dashboard":
      return renderDashboard();

    case "Government Rice History":
      return renderGovernmentRiceHistory();

    case "Customer Search":
      return renderSearch();

    case "Authentication":
      return renderAuthentication();

    case "Entitlement":
      return renderEntitlement();

    case "Ration Distribution":
      return renderDistribution();

    case "Complaints & Requests":
      return renderComplaintsRequests();

    case "Government Grocery Scheme Benefits":
      return renderComplaintsRequests();

    case "Receipt":
      return renderReceipt();

    case "Transactions":
      return renderTransactions();

    case "Pending Transactions":
      return renderPendingTransactions();

    case "Stock":
      return <Stock />;

    case "Settings":
      return renderSettings();

    default:
      return renderDashboard();
  }
}


  return (
    <div className="app-layout" style={styles.app}>
      {mobileMenuOpen && (
        <div
          className="mobile-sidebar-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`app-sidebar ${mobileMenuOpen ? "open" : ""}`}
        style={styles.sidebar}
      >
        <div style={styles.logo}>
          🍚 Smart Ration
        </div>

        <div style={styles.subtitle}>
          {t("Shopkeeper Panel")}
        </div>

        {menuItems.map((item) => (
  <button
    key={item}
    onClick={() => {
      setPage(item);

      if (item === "Government Grocery Scheme Benefits") {
  setRequestSection(
    "Request to Participate in Grocery Benefits"
  );
  setGroceryMessage("");
  loadGroceryRequests();
}

if (item === "Transactions") {
  loadGroceryRequests();
}
if (item === "Settings") {
  loadGroceryRequests();
}
      setMobileMenuOpen(false);

      window.scrollTo({
        top: 0,
        behavior: "instant",
      });
    }}
    style={{
      ...styles.menuButton,
      background:
        page === item
          ? "#1769A8"
          : "transparent",
      fontWeight:
        page === item ? "bold" : "normal",
    }}
  >
    {t(item)}
  </button>
))}
      </aside>

      <main className="app-main" style={styles.main}>
        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          ☰ Menu
        </button>

        <div style={styles.topbar}>
          <div>
            <h1 style={styles.heading}>
              {t(page)}
            </h1>

            <p style={styles.muted}>
              {t("Smart Ration Management System")}
            </p>
          </div>

          <div
            style={{
              padding: "9px 13px",
              borderRadius: "20px",
              background: online
                ? "#e1f5e9"
                : "#fff0e0",
              color: online
                ? "#176b3a"
                : "#a45112",
              fontWeight: "bold",
              fontSize: "13px",
            }}
          >
            {online
              ? `● ${t("Online")}`
              : `● ${t("Offline")}`}
          </div>
        </div>

        {renderPage()}
      </main>
    </div>
  );

}
export default App;