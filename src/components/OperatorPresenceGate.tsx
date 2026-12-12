import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { ActivityIndicator, Button, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { borrowApi } from '../api/borrow';
import { AppTheme } from '../theme/DarkTheme';

interface OperatorPresenceGateProps {
  children: React.ReactNode;
}

/**
 * Chặn sớm các màn hình Mượn / Trả sách trên Mobile nếu Admin/Staff
 * chưa được ghi nhận có mặt trong thư viện (`inside` qua cổng nhận diện khuôn mặt).
 */
export function OperatorPresenceGate({ children }: OperatorPresenceGateProps) {
  const { colors: c } = useTheme<AppTheme>();
  const navigation = useNavigation<any>();
  const [checking, setChecking] = useState(true);
  const [inside, setInside] = useState(false);
  const [message, setMessage] = useState('');

  const checkPresence = useCallback(async () => {
    setChecking(true);
    try {
      const res = await borrowApi.getMyOperatorPresence();
      setInside(res.inside === true);
      setMessage(
        res.message ||
          'Bạn phải có mặt trong thư viện (quét khuôn mặt tại cổng vào) mới có thể thực hiện mượn/trả sách.',
      );
    } catch (err: any) {
      setInside(false);
      setMessage(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          'Không thể xác minh trạng thái có mặt trong thư viện. Vui lòng thử lại.',
      );
    } finally {
      setChecking(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void checkPresence();
    }, [checkPresence]),
  );

  if (checking) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: c.background }]} edges={['bottom']}>
        <ActivityIndicator size="large" color={c.primary} />
        <Text variant="bodyMedium" style={[styles.helperText, { color: c.onSurfaceVariant }]}>
          Đang kiểm tra trạng thái có mặt trong thư viện...
        </Text>
      </SafeAreaView>
    );
  }

  if (!inside) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: c.background }]} edges={['bottom']}>
        <View style={[styles.iconWrap, { backgroundColor: 'rgba(245, 158, 11, 0.14)' }]}>
          <MaterialCommunityIcons name="door-closed-lock" size={44} color="#F59E0B" />
        </View>
        <Text variant="titleMedium" style={[styles.title, { color: c.onSurface }]}>
          Chưa xác nhận có mặt trong thư viện
        </Text>
        <Text variant="bodyMedium" style={[styles.desc, { color: c.onSurfaceVariant }]}>
          {message}
        </Text>
        <View style={styles.actions}>
          <Button mode="contained" icon="refresh" onPress={() => void checkPresence()}>
            Kiểm tra lại
          </Button>
          <Button mode="outlined" onPress={() => navigation.goBack()}>
            Quay lại
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontWeight: '700',
    textAlign: 'center',
  },
  desc: {
    textAlign: 'center',
    lineHeight: 21,
    maxWidth: 320,
  },
  helperText: {
    marginTop: 4,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginTop: 8,
  },
});
