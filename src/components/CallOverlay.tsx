import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { customerRepo } from '../storage/database';
import { Customer } from '../types/models';
import { colors, spacing, fontSize, borderRadius, shadows } from '../theme/colors';

const TAG_LABELS: Record<string, string> = {
  hot: '🔥 핫',
  warm: '☀️ 웜',
  cold: '❄️ 콜드',
  vip: '👑 VIP',
  deal: '💰 계약',
};

const TAG_COLORS: Record<string, string> = {
  hot: colors.tagHot,
  warm: colors.tagWarm,
  cold: colors.tagCold,
  vip: colors.tagVip,
  deal: colors.tagDeal,
};

interface CallOverlayProps {
  phoneNumber: string | null;
  visible: boolean;
  onClose: () => void;
}

export default function CallOverlay({ phoneNumber, visible, onClose }: CallOverlayProps) {
  const [customer, setCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    if (phoneNumber && visible) {
      const found = customerRepo.findByPhone(phoneNumber);
      setCustomer(found);
    }
  }, [phoneNumber, visible]);

  if (!visible) return null;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>전화 수신</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {customer ? (
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              <View style={styles.customerCard}>
                <View style={styles.customerHeader}>
                  <Text style={styles.customerName}>{customer.name}</Text>
                  {customer.tagIds.length > 0 && (
                    <View style={styles.tags}>
                      {customer.tagIds.slice(0, 2).map((tagId) => (
                        <View
                          key={tagId}
                          style={[styles.tag, { backgroundColor: TAG_COLORS[tagId] + '30' }]}
                        >
                          <Text style={[styles.tagText, { color: TAG_COLORS[tagId] }]}>
                            {TAG_LABELS[tagId]}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                <Text style={styles.phoneNumber}>{customer.phone}</Text>

                {customer.oneLine && customer.oneLine !== '(메모 없음)' && (
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>한 줄 요약</Text>
                    <Text style={styles.sectionValue}>{customer.oneLine}</Text>
                  </View>
                )}

                {customer.carInterest && (
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>관심 차량</Text>
                    <Text style={styles.sectionValue}>{customer.carInterest}</Text>
                  </View>
                )}

                {customer.memo && (
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>메모</Text>
                    <Text style={styles.memoText}>{customer.memo}</Text>
                  </View>
                )}

                {customer.lastContactAt && (
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>마지막 연락</Text>
                    <Text style={styles.sectionValue}>
                      {new Date(customer.lastContactAt).toLocaleDateString('ko-KR')}
                    </Text>
                  </View>
                )}
              </View>
            </ScrollView>
          ) : (
            <View style={styles.unknownContainer}>
              <Text style={styles.unknownTitle}>등록되지 않은 번호</Text>
              <Text style={styles.unknownPhone}>{phoneNumber}</Text>
              <Text style={styles.unknownSubtext}>
                통화 후 고객 정보를 추가할 수 있습니다
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const { height } = Dimensions.get('window');

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: colors.bgSecondary,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: height * 0.75,
    ...shadows.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: fontSize.xl,
    fontWeight: '900',
    color: colors.text,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  content: {
    padding: spacing.md,
  },
  customerCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  customerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  customerName: {
    fontSize: fontSize.xxxl,
    fontWeight: '900',
    color: colors.text,
    flex: 1,
  },
  tags: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  tagText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  phoneNumber: {
    fontSize: fontSize.lg,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionLabel: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  sectionValue: {
    fontSize: fontSize.base,
    color: colors.text,
    lineHeight: 22,
  },
  memoText: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  unknownContainer: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  unknownTitle: {
    fontSize: fontSize.xxl,
    fontWeight: '900',
    color: colors.text,
    marginBottom: spacing.md,
  },
  unknownPhone: {
    fontSize: fontSize.xl,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: spacing.lg,
  },
  unknownSubtext: {
    fontSize: fontSize.base,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
