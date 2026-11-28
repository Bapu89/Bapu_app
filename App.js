import React, { useState } from 'react';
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
} from 'react-native';

const NETWORK_PREFIXES = {
  MTN: ['0803', '0806', '0703', '0706', '0813', '0816', '0810', '0814', '0903', '0906', '0913', '0916'],
  Airtel: ['0802', '0808', '0708', '0812', '0701', '0902', '0907', '0901', '0912'],
  Glo: ['0805', '0807', '0705', '0815', '0811', '0905', '0915'],
  '9mobile': ['0809', '0817', '0818', '0909', '0908'],
};

const DATA_PLANS = {
  MTN: [
    { id: 'mtn-1', name: '1GB SME (30 Days)', price: 300 },
    { id: 'mtn-2', name: '2GB SME (30 Days)', price: 600 },
    { id: 'mtn-5', name: '5GB SME (30 Days)', price: 1500 },
  ],
  Airtel: [
    { id: 'air-1', name: '1GB CG (30 Days)', price: 320 },
    { id: 'air-2', name: '2GB CG (30 Days)', price: 640 },
    { id: 'air-5', name: '5GB CG (30 Days)', price: 1600 },
  ],
  Glo: [
    { id: 'glo-1', name: '1.05GB (14 Days)', price: 280 },
    { id: 'glo-2', name: '2.9GB (30 Days)', price: 750 },
    { id: 'glo-5', name: '5.8GB (30 Days)', price: 1450 },
  ],
  '9mobile': [
    { id: '9m-1', name: '1.5GB (30 Days)', price: 350 },
    { id: '9m-2', name: '3GB (30 Days)', price: 700 },
    { id: '9m-5', name: '4.5GB (30 Days)', price: 1000 },
  ],
};

function detectNetwork(phone) {
  const digits = phone.replace(/\D/g, '');
  const prefix = digits.slice(0, 4);
  for (const [net, list] of Object.entries(NETWORK_PREFIXES)) {
    if (list.includes(prefix)) return net;
  }
  return 'MTN';
}

export default function App() {
  const [balance, setBalance] = useState(5000);
  const [hideBalance, setHideBalance] = useState(false);
  const [phone, setPhone] = useState('');
  const [network, setNetwork] = useState('MTN');
  const [planType, setPlanType] = useState('SME');
  const [selectedPlan, setSelectedPlan] = useState(DATA_PLANS.MTN[0]);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pin, setPin] = useState('');
  const [receipt, setReceipt] = useState(null);

  const handlePhoneChange = (value) => {
    setPhone(value);
    if (value.replace(/\D/g, '').length >= 4) {
      const detected = detectNetwork(value);
      setNetwork(detected);
      setSelectedPlan(DATA_PLANS[detected][0]);
    }
  };

  const handleSelectNetwork = (net) => {
    setNetwork(net);
    setSelectedPlan(DATA_PLANS[net][0]);
  };

  const handleConfirmPurchase = () => {
    if (phone.replace(/\D/g, '').length < 10) {
      Alert.alert('Invalid Number', 'Enter a valid 11-digit Nigerian phone number.');
      return;
    }
    setPin('');
    setPinModalVisible(true);
  };

  const handlePinSubmit = () => {
    if (pin.length !== 4) {
      Alert.alert('PIN Required', 'Enter your 4-digit transaction PIN.');
      return;
    }
    if (balance < selectedPlan.price) {
      setPinModalVisible(false);
      Alert.alert('Insufficient Balance', 'Your wallet balance is too low for this plan.');
      return;
    }
    const newBalance = balance - selectedPlan.price;
    setBalance(newBalance);
    setPinModalVisible(false);
    setReceipt({
      ref: `BAPU-${Date.now().toString().slice(-6)}`,
      network,
      planType,
      planName: selectedPlan.name,
      phone,
      amount: selectedPlan.price,
      status: 'Successful',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.brand}>Bapu Data</Text>
          <Text style={styles.subtitle}>Instant VTU & Data Top-Up</Text>
        </View>

        <View style={styles.walletCard}>
          <View style={styles.walletTopRow}>
            <Text style={styles.walletLabel}>Wallet Balance</Text>
            <TouchableOpacity onPress={() => setHideBalance(!hideBalance)}>
              <Text style={styles.toggleText}>{hideBalance ? 'Show' : 'Hide'}</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.walletAmount}>
            {hideBalance ? '₦••••••' : `₦${balance.toLocaleString()}`}
          </Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Buy Data</Text>

          <Text style={styles.label}>Recipient Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="0803 000 0000"
            placeholderTextColor="#889993"
            keyboardType="phone-pad"
            maxLength={14}
            value={phone}
            onChangeText={handlePhoneChange}
          />

          <Text style={styles.label}>Network</Text>
          <View style={styles.row}>
            {Object.keys(NETWORK_PREFIXES).map((net) => (
              <TouchableOpacity
                key={net}
                style={[styles.chip, network === net && styles.chipActive]}
                onPress={() => handleSelectNetwork(net)}
              >
                <Text style={[styles.chipText, network === net && styles.chipTextActive]}>
                  {net}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Plan Type</Text>
          <View style={styles.row}>
            {['SME', 'Gifting', 'Corporate'].map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.chip, planType === type && styles.chipActive]}
                onPress={() => setPlanType(type)}
              >
                <Text style={[styles.chipText, planType === type && styles.chipTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Select Bundle</Text>
          {(DATA_PLANS[network] || DATA_PLANS.MTN).map((item) => {
            const active = selectedPlan?.id === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.planRow, active && styles.planRowActive]}
                onPress={() => setSelectedPlan(item)}
              >
                <Text style={[styles.planName, active && styles.planNameActive]}>
                  {item.name}
                </Text>
                <Text style={[styles.planPrice, active && styles.planNameActive]}>
                  ₦{item.price}
                </Text>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity style={styles.primaryBtn} onPress={handleConfirmPurchase}>
            <Text style={styles.primaryBtnText}>
              Continue — ₦{selectedPlan.price}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={pinModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Enter Transaction PIN</Text>
            <Text style={styles.modalSub}>
              Sending {selectedPlan.name} ({planType}) to {phone || 'recipient'}
            </Text>
            <TextInput
              style={styles.pinInput}
              placeholder="••••"
              placeholderTextColor="#889993"
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
              value={pin}
              onChangeText={setPin}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setPinModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={handlePinSubmit}>
                <Text style={styles.primaryBtnText}>Pay ₦{selectedPlan.price}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(receipt)} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Transaction Receipt</Text>
            {receipt && (
              <View style={styles.receiptBox}>
                <Text style={styles.receiptLine}>Status: {receipt.status}</Text>
                <Text style={styles.receiptLine}>Ref: {receipt.ref}</Text>
                <Text style={styles.receiptLine}>
                  Network: {receipt.network} ({receipt.planType})
                </Text>
                <Text style={styles.receiptLine}>Plan: {receipt.planName}</Text>
                <Text style={styles.receiptLine}>Phone: {receipt.phone}</Text>
                <Text style={styles.receiptLine}>Amount: ₦{receipt.amount}</Text>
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F5' },
  content: { padding: 16, paddingBottom: 32 },
  header: { marginBottom: 14 },
  brand: { fontSize: 24, fontWeight: '700', color: '#065F46' },
  subtitle: { fontSize: 13, color: '#4B5563', marginTop: 2 },
  walletCard: {
    backgroundColor: '#047857',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
  },
  walletTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  walletLabel: { color: '#D1FAE5', fontSize: 13, fontWeight: '600' },
  toggleText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  walletAmount: { color: '#FFFFFF', fontSize: 30, fontWeight: '800', marginTop: 8 },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: { backgroundColor: '#059669', borderColor: '#059669' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  chipTextActive: { color: '#FFFFFF' },
  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 8,
  },
  planRowActive: { backgroundColor: '#ECFDF5', borderColor: '#059669' },
  planName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  planPrice: { fontSize: 14, fontWeight: '700', color: '#047857' },
  planNameActive: { color: '#065F46' },
  primaryBtn: {
    backgroundColor: '#059669',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 6 },
  modalSub: { fontSize: 13, color: '#4B5563', marginBottom: 14 },
  pinInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 12,
    fontSize: 20,
    textAlign: 'center',
    letterSpacing: 8,
    color: '#111827',
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  cancelBtnText: { color: '#374151', fontWeight: '700' },
  confirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#059669',
    alignItems: 'center',
  },
  receiptBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 12,
    marginVertical: 10,
    gap: 4,
  },
  receiptLine: { fontSize: 13, color: '#1F2937' },
});
  
