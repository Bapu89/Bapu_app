import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const COLORS = {
  primary: "#0F766E",
  primaryDark: "#115E59",
  accent: "#10B981",
  bg: "#F8FAFC",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
};

const API_BASE_URL = "https://bapu.com.ng/api";

const NETWORKS = ["MTN", "Airtel", "Glo", "9mobile"];
const PLAN_TYPES = ["SME", "Gifting", "Corporate"];

const SAMPLE_PLANS = {
  MTN: {
    SME: [
      { id: "mtn-sme-1", size: "1GB", validity: "30 Days", price: 300 },
      { id: "mtn-sme-2", size: "2GB", validity: "30 Days", price: 600 },
      { id: "mtn-sme-5", size: "5GB", validity: "30 Days", price: 1500 },
    ],
    Gifting: [
      { id: "mtn-gif-1", size: "1.5GB", validity: "30 Days", price: 1000 },
      { id: "mtn-gif-3", size: "3GB", validity: "30 Days", price: 1800 },
    ],
    Corporate: [
      { id: "mtn-corp-1", size: "1GB", validity: "30 Days", price: 280 },
      { id: "mtn-corp-3", size: "3GB", validity: "30 Days", price: 840 },
    ],
  },
  Airtel: {
    SME: [
      { id: "air-sme-1", size: "1GB", validity: "30 Days", price: 310 },
      { id: "air-sme-2", size: "2GB", validity: "30 Days", price: 620 },
    ],
    Gifting: [
      { id: "air-gif-1", size: "1.5GB", validity: "30 Days", price: 1000 },
      { id: "air-gif-4", size: "4.5GB", validity: "30 Days", price: 2000 },
    ],
    Corporate: [
      { id: "air-corp-1", size: "1GB", validity: "30 Days", price: 290 },
      { id: "air-corp-5", size: "5GB", validity: "30 Days", price: 1450 },
    ],
  },
  Glo: {
    SME: [{ id: "glo-sme-1", size: "1GB", validity: "14 Days", price: 290 }],
    Gifting: [
      { id: "glo-gif-1", size: "1.35GB", validity: "14 Days", price: 500 },
      { id: "glo-gif-3", size: "2.9GB", validity: "30 Days", price: 1000 },
    ],
    Corporate: [{ id: "glo-corp-2", size: "2GB", validity: "30 Days", price: 580 }],
  },
  "9mobile": {
    SME: [{ id: "9m-sme-1", size: "1GB", validity: "30 Days", price: 250 }],
    Gifting: [{ id: "9m-gif-2", size: "2GB", validity: "30 Days", price: 1000 }],
    Corporate: [{ id: "9m-corp-3", size: "3GB", validity: "30 Days", price: 750 }],
  },
};

function detectNetwork(phoneNumber) {
  const cleaned = phoneNumber.replace(/\D/g, "");
  const prefix = cleaned.startsWith("234")
    ? "0" + cleaned.slice(3, 6)
    : cleaned.slice(0, 4);

  const mtn = ["0803", "0806", "0703", "0706", "0813", "0816", "0810", "0814", "0903", "0906", "0913", "0916"];
  const airtel = ["0802", "0808", "0708", "0812", "0701", "0902", "0901", "0904", "0907", "0912"];
  const glo = ["0805", "0807", "0705", "0815", "0811", "0905", "0915"];
  const nineMobile = ["0809", "0818", "0817", "0909", "0908"];

  if (mtn.includes(prefix)) return "MTN";
  if (airtel.includes(prefix)) return "Airtel";
  if (glo.includes(prefix)) return "Glo";
  if (nineMobile.includes(prefix)) return "9mobile";
  return null;
}

export default function App() {
  const [token, setToken] = useState(null);
  const [isRegister, setIsRegister] = useState(false);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [screen, setScreen] = useState("home");
  const [balance, setBalance] = useState(5000);
  const [hideBalance, setHideBalance] = useState(false);
  const [walletModalVisible, setWalletModalVisible] = useState(false);

  const [selectedNetwork, setSelectedNetwork] = useState("MTN");
  const [selectedPlanType, setSelectedPlanType] = useState("SME");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [recipientPhone, setRecipientPhone] = useState("");
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pin, setPin] = useState("");
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem("userToken").then((savedToken) => {
      if (savedToken) setToken(savedToken);
    });
  }, []);

  const handlePhoneInput = (value) => {
    setRecipientPhone(value);
    const detected = detectNetwork(value);
    if (detected) {
      setSelectedNetwork(detected);
      setSelectedPlan(null);
    }
  };

  const handleAuth = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Missing details", "Please enter your username/email and password.");
      return;
    }

    try {
      const endpoint = isRegister ? `${API_BASE_URL}/register` : `${API_BASE_URL}/login`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, phone, password }),
      });

      if (response.ok) {
        const data = await response.json();
        await AsyncStorage.setItem("userToken", data.token || "active_session");
        setToken(data.token || "active_session");
        if (data.balance !== undefined) setBalance(Number(data.balance));
      } else {
        await AsyncStorage.setItem("userToken", "preview_session");
        setToken("preview_session");
      }
    } catch (err) {
      await AsyncStorage.setItem("userToken", "preview_session");
      setToken("preview_session");
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem("userToken");
    setToken(null);
    setScreen("home");
  };

  const startDataPurchase = () => {
    const cleanPhone = recipientPhone.replace(/\D/g, "");
    if (!selectedPlan) {
      Alert.alert("Select a plan", "Please choose a data bundle first.");
      return;
    }
    if (cleanPhone.length < 10) {
      Alert.alert("Invalid number", "Please enter a valid 10 or 11-digit phone number.");
      return;
    }
    if (balance < selectedPlan.price) {
      Alert.alert("Insufficient wallet", "Please fund your wallet before buying this plan.");
      return;
    }
    setPin("");
    setPinModalVisible(true);
  };

  const confirmPinAndVend = async () => {
    if (pin.length < 4) {
      Alert.alert("Enter PIN", "Please enter your 4-digit transaction PIN.");
      return;
    }

    setPinModalVisible(false);

    const updatedBalance = balance - selectedPlan.price;
    setBalance(updatedBalance);

    setReceipt({
      ref: "BAPU-" + Date.now().toString().slice(-6),
      network: selectedNetwork,
      planType: selectedPlanType,
      bundle: `${selectedPlan.size} (${selectedPlan.validity})`,
      phone: recipientPhone,
      amount: selectedPlan.price,
      status: "Successful",
      date: new Date().toLocaleString(),
    });

    setSelectedPlan(null);
    setRecipientPhone("");
  };

  if (!token) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
        <ScrollView contentContainerStyle={styles.authContainer}>
          <View style={styles.brandHeader}>
            <Text style={styles.brandTitle}>BAPU DATA</Text>
            <Text style={styles.brandSubtitle}>
              {isRegister ? "Create your account" : "Sign in to your account"}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.tabRow}>
              <TouchableOpacity
                style={[styles.tabBtn, !isRegister && styles.activeTab]}
                onPress={() => setIsRegister(false)}
              >
                <Text style={[styles.tabText, !isRegister && styles.activeTabText]}>Login</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tabBtn, isRegister && styles.activeTab]}
                onPress={() => setIsRegister(true)}
              >
                <Text style={[styles.tabText, isRegister && styles.activeTabText]}>Sign Up</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Username or Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter username or email"
              placeholderTextColor={COLORS.muted}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />

            {isRegister && (
              <>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor={COLORS.muted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="080XXXXXXXX"
                  placeholderTextColor={COLORS.muted}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </>
            )}

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter password"
              placeholderTextColor={COLORS.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity style={styles.primaryBtn} onPress={handleAuth}>
              <Text style={styles.primaryBtnText}>
                {isRegister ? "Create Account" : "Sign In"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === "buyData") {
    const plans = SAMPLE_PLANS[selectedNetwork]?.[selectedPlanType] || [];

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
        <ScrollView contentContainerStyle={styles.dashboardContainer}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => setScreen("home")} style={styles.backBtn}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.screenTitle}>Buy Data</Text>
            <Text style={styles.miniBalance}>₦{balance.toLocaleString("en-NG")}</Text>
          </View>

          <Text style={styles.sectionTitle}>1. Select Network</Text>
          <View style={styles.rowWrap}>
            {NETWORKS.map((net) => (
              <TouchableOpacity
                key={net}
                style={[styles.chip, selectedNetwork === net && styles.chipActive]}
                onPress={() => {
                  setSelectedNetwork(net);
                  setSelectedPlan(null);
                }}
              >
                <Text style={[styles.chipText, selectedNetwork === net && styles.chipTextActive]}>
                  {net}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>2. Plan Type</Text>
          <View style={styles.rowWrap}>
            {PLAN_TYPES.map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.typeTab, selectedPlanType === type && styles.typeTabActive]}
                onPress={() => {
                  setSelectedPlanType(type);
                  setSelectedPlan(null);
                }}
              >
                <Text style={[styles.typeTabText, selectedPlanType === type && styles.typeTabTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>3. Choose Bundle</Text>
          <View style={styles.grid}>
            {plans.map((plan) => {
              const active = selectedPlan?.id === plan.id;
              return (
                <TouchableOpacity
                  key={plan.id}
                  style={[styles.planCard, active && styles.planCardActive]}
                  onPress={() => setSelectedPlan(plan)}
                >
                  <Text style={styles.planSize}>{plan.size}</Text>
                  <Text style={styles.planValidity}>{plan.validity}</Text>
                  <Text style={styles.planPrice}>₦{plan.price.toLocaleString("en-NG")}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>4. Recipient Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="08012345678 (auto-detects network)"
            placeholderTextColor={COLORS.muted}
            value={recipientPhone}
            onChangeText={handlePhoneInput}
            keyboardType="phone-pad"
            maxLength={14}
          />

          <TouchableOpacity style={styles.primaryBtn} onPress={startDataPurchase}>
            <Text style={styles.primaryBtnText}>
              {selectedPlan
                ? `Continue • ₦${selectedPlan.price.toLocaleString("en-NG")}`
                : "Select a Plan to Continue"}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        <Modal
          visible={pinModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setPinModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Enter 4-Digit PIN</Text>
              <Text style={styles.modalText}>
                Confirm {selectedNetwork} {selectedPlan?.size} ({selectedPlanType}) for{" "}
                {recipientPhone} at ₦{selectedPlan?.price}.
              </Text>
              <TextInput
                style={[styles.input, styles.pinInput]}
                placeholder="••••"
                placeholderTextColor={COLORS.muted}
                value={pin}
                onChangeText={setPin}
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
              />
              <TouchableOpacity style={styles.primaryBtn} onPress={confirmPinAndVend}>
                <Text style={styles.primaryBtnText}>Confirm Purchase</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setPinModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal
          visible={!!receipt}
          transparent
          animationType="slide"
          onRequestClose={() => setReceipt(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Transaction Receipt</Text>
              {receipt && (
                <View style={styles.receiptBox}>
                  <Text style={styles.receiptRow}>Status: {receipt.status}</Text>
                  <Text style={styles.receiptRow}>Reference: {receipt.ref}</Text>
                  <Text style={styles.receiptRow}>Network: {receipt.network} ({receipt.planType})</Text>
                  <Text style={styles.receiptRow}>Bundle: {receipt.bundle}</Text>
                  <Text style={styles.receiptRow}>Recipient: {receipt.phone}</Text>
                  <Text style={styles.receiptRow}>Amount: ₦{receipt.amount.toLocaleString("en-NG")}</Text>
                  <Text style={styles.receiptRow}>Date: {receipt.date}</Text>
                </View>
              )}
              <TouchableOpacity style={styles.primaryBtn} onPress={() => setReceipt(null)}>
                <Text style={styles.primaryBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <ScrollView contentContainerStyle={styles.dashboardContainer}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userTitle}>{username || "Member"}</Text>
          </View>
          <TouchableOpacity style={styles.logoutChip} onPress={handleLogout}>
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.walletCard}>
          <View style={styles.walletRow}>
            <Text style={styles.walletLabel}>WALLET BALANCE</Text>
            <TouchableOpacity onPress={() => setHideBalance(!hideBalance)}>
              <Text style={styles.toggleText}>{hideBalance ? "Show" : "Hide"}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.balanceText}>
            {hideBalance
              ? "₦ ••••••"
              : `₦${Number(balance).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`}
          </Text>

          <TouchableOpacity style={styles.fundBtn} onPress={() => setWalletModalVisible(true)}>
            <Text style={styles.fundBtnText}>+ Fund Wallet</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Quick Services</Text>
        <View style={styles.grid}>
          <TouchableOpacity style={styles.serviceCard} onPress={() => setScreen("buyData")}>
            <Text style={styles.serviceLabel}>Buy Data</Text>
            <Text style={styles.serviceTag}>MTN • Airtel • Glo • 9mobile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => Alert.alert("Airtime", "Ready to add Airtime screen next!")}
          >
            <Text style={styles.serviceLabel}>Buy Airtime</Text>
            <Text style={styles.serviceTag}>Instant Top-Up</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => Alert.alert("Cable TV", "Ready to add Cable TV screen next!")}
          >
            <Text style={styles.serviceLabel}>Cable TV</Text>
            <Text style={styles.serviceTag}>DSTV • GOTV • Startimes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => Alert.alert("Electricity", "Ready to add Electricity screen next!")}
          >
            <Text style={styles.serviceLabel}>Electricity</Text>
            <Text style={styles.serviceTag}>Prepaid & Postpaid</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={walletModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setWalletModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Fund Wallet</Text>
            <Text style={styles.modalText}>
              Transfer to your dedicated virtual account from your website dashboard for automatic funding.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={() => setWalletModalVisible(false)}>
              <Text style={styles.primaryBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  authContainer: { flexGrow: 1, justifyContent: "center", padding: 20 },
  brandHeader: { alignItems: "center", marginBottom: 24 },
  brandTitle: { fontSize: 28, fontWeight: "800", 
