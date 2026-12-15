import React, { useCallback, useMemo, useState } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { Alert, Image, RefreshControl, ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Chip, Surface, Text, useTheme } from 'react-native-paper';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { borrowApi } from '../../../api/borrow';
import { scheduleApi } from '../../../api/schedule';
import { achievementApi } from '../../../api/achievement';
import { useHighestTier } from '../../achievements/hooks/useHighestTier';
import { invalidateAchievementOverview } from '../../achievements/hooks/useAchievementOverview';
import { HomeAchievementCard } from '../../achievements/components/HomeAchievementCard';
import { BadgeUnlockModal } from '../../achievements/components/BadgeUnlockModal';
import { useAccessRealtime } from '../hooks/useAccessRealtime';
import { useAuth } from '../../../context/AuthContext';
import { triggerHaptic } from '../../../utils/haptics';
import { AppTheme } from '../../../theme/DarkTheme';
import {
  GradientHeader,
  StatCard,
  SectionCard,
  QuickActionButton,
  EmptyState,
  GRADIENTS,
} from '../../../theme/MobileDesignSystem';
import { GreetingBar } from '../../../components/GreetingBar';
import { BorrowRecord, CameraEvent, StaffScheduleAssignment } from '../../../types';
import { formatDate, getDaysUntil, isOverdue, toDateInput } from '../../../utils/dateUtils';
import { getAssignmentTimeState } from '../../../utils/assignmentUtils';

interface HomeScreenProps {
  navigation: any;
}

type StaffAction = {
  title: string;
  description: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  route: string;
  gradient: string[];
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const theme = useTheme() as AppTheme;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { user, patron, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const isStaffScanner = user?.role === 'admin' || user?.role === 'staff';
  const { events: accessEvents, status: accessWsStatus } = useAccessRealtime(isStaffScanner);
  const {
    overview: achievementOverview,
    isLoading: achievementLoading,
    isError: achievementError,
    refetch: refetchAchievements,
  } = useHighestTier();
  const [dismissedUnlockIds, setDismissedUnlockIds] = useState<Record<string, true>>({});

  const today = toDateInput(new Date());
  const tomorrow = toDateInput(new Date(Date.now() + 86400000));

  const {
    data: borrows = [],
    error: borrowsError,
    isFetching: borrowsFetching,
    refetch: refetchBorrows,
  } = useQuery<BorrowRecord[], Error>({
    queryKey: ['activeBorrows'],
    queryFn: () => borrowApi.getHistory('borrowed'),
    enabled: isAuthenticated && !isStaffScanner,
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: scheduleResult,
    isFetching: scheduleFetching,
    refetch: refetchSchedule,
  } = useQuery({
    queryKey: ['todaySchedule', today],
    queryFn: () => scheduleApi.getMySchedules(today, tomorrow),
    enabled: isAuthenticated && isStaffScanner,
    staleTime: 5 * 60 * 1000,
  });

  const todayAssignments: StaffScheduleAssignment[] = scheduleResult?.items || [];
  const loadError = borrowsError?.message || null;
  const refreshing = borrowsFetching || scheduleFetching;

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) {
        refetchBorrows();
        refetchSchedule();
        if (!isStaffScanner) {
          void refetchAchievements();
        }
      }
    }, [isAuthenticated, isStaffScanner, refetchBorrows, refetchSchedule, refetchAchievements]),
  );

  const onRefresh = async () => {
    await Promise.all([
      refetchBorrows(),
      refetchSchedule(),
      ...(!isStaffScanner ? [refetchAchievements()] : []),
    ]);
  };

  const pendingUnlock = useMemo(() => {
    if (isStaffScanner || !achievementOverview?.newlyUnlocked?.length) return null;
    return (
      achievementOverview.newlyUnlocked.find((n) => !dismissedUnlockIds[n.notificationId]) ?? null
    );
  }, [isStaffScanner, achievementOverview, dismissedUnlockIds]);

  const pendingUnlockName = useMemo(() => {
    if (!pendingUnlock || !achievementOverview?.items) return undefined;
    return achievementOverview.items.find((i) => i.code === pendingUnlock.code)?.name;
  }, [pendingUnlock, achievementOverview]);

  const handleAcknowledgeUnlock = async (notificationId: string) => {
    setDismissedUnlockIds((prev) => ({ ...prev, [notificationId]: true }));
    try {
      await achievementApi.acknowledge([notificationId]);
      await invalidateAchievementOverview(queryClient);
    } catch {
      // Keep dismissed locally for current session
    }
  };

  const [renewingId, setRenewingId] = useState<string | null>(null);

  const handleRenew = (record: BorrowRecord) => {
    triggerHaptic.medium();
    Alert.alert(
      'Xác nhận gia hạn sách',
      `Bạn có muốn gia hạn cuốn sách "${record.book?.title || record.book_id}" thêm thời gian không?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Gia hạn ngay',
          onPress: async () => {
            try {
              setRenewingId(record.id);
              const res = await borrowApi.renewBorrow(record.id);
              triggerHaptic.success();
              Alert.alert('Thành công', res.message || 'Gia hạn sách thành công!');
              refetchBorrows();
            } catch (err: any) {
              triggerHaptic.error();
              const msg = err?.response?.data?.detail || err?.response?.data?.message || 'Không thể gia hạn sách vào lúc này';
              Alert.alert('Gia hạn thất bại', msg);
            } finally {
              setRenewingId(null);
            }
          },
        },
      ],
    );
  };

  const openWithPresenceCheck = async (route: string) => {
    if (route !== 'StaffBorrow' && route !== 'StaffReturn') {
      navigation.navigate(route);
      return;
    }
    try {
      const res = await borrowApi.getMyOperatorPresence();
      if (!res.inside) {
        triggerHaptic.warning();
        Alert.alert(
          'Chưa xác nhận có mặt trong thư viện',
          res.message || 'Bạn phải có mặt trong thư viện (quét khuôn mặt tại cổng vào) mới có thể thực hiện mượn/trả sách.',
        );
        return;
      }
      navigation.navigate(route);
    } catch (err: any) {
      triggerHaptic.error();
      const msg = err?.response?.data?.detail || err?.response?.data?.message || 'Không thể kiểm tra trạng thái có mặt trong thư viện. Vui lòng thử lại.';
      Alert.alert('Không thể truy cập', msg);
    }
  };

  const activeBorrows = borrows.filter((item) => item.status === 'borrowed');
  const overdueCount = activeBorrows.filter((item) => isOverdue(item.due_at)).length;
  const displayName = user?.full_name || user?.email || 'Người dùng';
  const roleLabel = user?.role === 'admin' ? 'Quản trị viên' : user?.role === 'staff' ? 'Nhân viên' : 'Độc giả';

  const nowShift = useMemo(() => {
    const nowItems = todayAssignments.filter((a) => getAssignmentTimeState(a) === 'now');
    return nowItems.length > 0 ? nowItems[0] : null;
  }, [todayAssignments]);

  const staffActions: StaffAction[] = [
    {
      title: 'Trả sách',
      description: 'Quét mã trả sách tại quầy.',
      icon: 'barcode-scan',
      route: 'StaffReturn',
      gradient: GRADIENTS.emerald,
    },
    {
      title: 'Tạo phiếu mượn',
      description: 'Lập phiếu mượn mới cho độc giả.',
      icon: 'book-plus-multiple',
      route: 'StaffBorrow',
      gradient: GRADIENTS.navy,
    },
    // [HIDDEN] Tạm ẩn Nhập sách của Staff/Admin trên Mobile
    // {
    //   title: 'Nhập sách',
    //   description: 'Quét ISBN và nhập sách mới vào thư viện.',
    //   icon: 'package-variant-closed',
    //   route: 'ImportBooks',
    //   gradient: GRADIENTS.amber,
    // },
    {
      title: 'Lịch trực',
      description: 'Xem ca làm việc và lịch trực của bạn.',
      icon: 'calendar-clock',
      route: 'Schedule',
      gradient: GRADIENTS.steel,
    },
    {
      title: 'Tham quan 3D',
      description: 'Khám phá không gian thư viện thực tế ảo 360 độ.',
      icon: 'compass-outline',
      route: 'LibraryTour',
      gradient: GRADIENTS.amberLight,
    },
    {
      title: 'Hồ sơ',
      description: 'Cài đặt tài khoản, bảo mật và giao diện.',
      icon: 'account-cog',
      route: 'Profile',
      gradient: GRADIENTS.slate,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <GradientHeader
          title={displayName}
          subtitle={roleLabel}
          icon={isStaffScanner ? 'shield-account' : 'account'}
          right={
            user?.avatar_url ? (
              <Avatar.Image size={40} source={{ uri: user.avatar_url }} />
            ) : (
              <Avatar.Text size={40} label={displayName.slice(0, 1).toUpperCase()} color={theme.colors.onPrimary} style={{ backgroundColor: 'rgba(255,255,255,0.2)' }} />
            )
          }
        />

        <GreetingBar
          userName={displayName}
          onRefresh={onRefresh}
          liveConnected={accessWsStatus === 'connected' || !isStaffScanner}
        />

        {/* Quick Actions Shortcuts */}
        <SectionCard title="Tiện ích nhanh" icon="lightning-bolt" accentColor={theme.colors.secondary}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickActionsContainer}
          >
            {isStaffScanner ? (
              <>
                <QuickActionButton
                  label="Trả sách"
                  icon="barcode-scan"
                  color={GRADIENTS.emerald[0]}
                  onPress={() => void openWithPresenceCheck('StaffReturn')}
                />
                <QuickActionButton
                  label="Mượn sách"
                  icon="book-plus-multiple"
                  color={GRADIENTS.navy[0]}
                  onPress={() => void openWithPresenceCheck('StaffBorrow')}
                />
                {/* [HIDDEN] Tạm ẩn Nhập sách của Staff/Admin trên Mobile
                <QuickActionButton
                  label="Nhập sách"
                  icon="package-variant-closed"
                  color={GRADIENTS.amber[0]}
                  onPress={() => navigation.navigate('ImportBooks')}
                />
                */}
                <QuickActionButton
                  label="Lịch trực"
                  icon="calendar-clock"
                  color={GRADIENTS.steel[0]}
                  onPress={() => navigation.navigate('Schedule')}
                />
                <QuickActionButton
                  label="Hỏi AI"
                  icon="robot"
                  color={GRADIENTS.violet[0]}
                  onPress={() => navigation.navigate('AIChat')}
                />
                {user?.role === 'admin' && (
                  <QuickActionButton
                    label="Tri thức RAG"
                    icon="book-open-page-variant"
                    color={GRADIENTS.indigo[0]}
                    onPress={() => navigation.navigate('KnowledgeBase')}
                  />
                )}
              </>
            ) : (
              <>
                <QuickActionButton
                  label="Tìm sách"
                  icon="book-search"
                  color={GRADIENTS.navy[0]}
                  onPress={() => navigation.navigate('BookCatalog')}
                />
                <QuickActionButton
                  label="Gợi ý sách"
                  icon="lightbulb-on-outline"
                  color={GRADIENTS.amber[0]}
                  onPress={() => navigation.navigate('BookRecommendations')}
                />
                <QuickActionButton
                  label="Thẻ thư viện"
                  icon="card-account-details"
                  color={GRADIENTS.emerald[0]}
                  onPress={() => navigation.navigate('Profile')}
                />
                <QuickActionButton
                  label="Tham quan 3D"
                  icon="compass-outline"
                  color={GRADIENTS.steel[0]}
                  onPress={() => navigation.navigate('LibraryTour')}
                />
                <QuickActionButton
                  label="Hỏi trợ lý AI"
                  icon="robot"
                  color={GRADIENTS.violet[0]}
                  onPress={() => navigation.navigate('AIChat')}
                />
              </>
            )}
          </ScrollView>
        </SectionCard>

        {isStaffScanner && (
          <SectionCard
            title="Ra/vào cổng gần đây"
            icon="door"
            accentColor={theme.colors.primary}
          >
            {accessWsStatus === 'error' ? (
              <Text variant="bodySmall" style={styles.mutedText}>
                Không thể kết nối luồng ra/vào thời gian thực.
              </Text>
            ) : accessEvents.length === 0 ? (
              <EmptyState icon="door" message="Chưa có hoạt động ra/vào gần đây" />
            ) : (
              <View style={styles.accessList}>
                {accessEvents.map((ev: CameraEvent) => {
                  const isEntry = ev.access_type === 'entry';
                  const granted = ev.status === 'granted' || ev.status === 'already_granted';
                  return (
                    <View key={ev.event_id} style={styles.accessRow}>
                      <MaterialCommunityIcons
                        name={isEntry ? 'login' : 'logout'}
                        size={20}
                        color={isEntry ? GRADIENTS.blue[0] : GRADIENTS.amber[0]}
                      />
                      <View style={styles.accessInfo}>
                        <Text variant="bodySmall" style={styles.cardTitle} numberOfLines={1}>
                          {ev.full_name || ev.student_code || 'Không xác định'}
                        </Text>
                        <Text variant="bodySmall" style={styles.mutedText}>
                          {isEntry ? 'Vào' : 'Ra'} · {formatDate(ev.occurred_at)}
                        </Text>
                      </View>
                      <Chip
                        compact
                        style={granted ? styles.successChip : styles.errorChip}
                        textStyle={granted ? styles.successChipText : styles.errorChipText}
                      >
                        {granted ? 'Thành công' : 'Từ chối'}
                      </Chip>
                    </View>
                  );
                })}
              </View>
            )}
          </SectionCard>
        )}

        {nowShift ? (
          <SectionCard
            title="Ca trực hiện tại"
            icon="clock-outline"
            accentColor="#8b5cf6"
            right={
              <Button mode="contained-tonal" compact onPress={() => navigation.navigate('Schedule')}>
                Chi tiết
              </Button>
            }
          >
            <View style={{ gap: 4, marginLeft: 16 }}>
              <Text variant="titleSmall" style={styles.cardTitle}>
                {nowShift.shift?.name || 'Ca trực'}
              </Text>
              <Text variant="bodySmall" style={styles.mutedText}>
                {nowShift.shift?.startTime?.slice(0, 5)} — {nowShift.shift?.endTime?.slice(0, 5)}
              </Text>
              {nowShift.zone ? (
                <Text variant="bodySmall" style={styles.mutedText}>
                  Khu vực: {nowShift.zone.zoneName || nowShift.zoneId}
                </Text>
              ) : null}
              {nowShift.attendance?.checkInAt ? (
                <Chip compact icon="check-circle" style={{ alignSelf: 'flex-start', backgroundColor: '#10b98122' }} textStyle={{ color: '#10b981', fontWeight: '700' }}>
                  Đã check-in
                </Chip>
              ) : (
                <Chip compact icon="alert-circle-outline" style={{ alignSelf: 'flex-start', backgroundColor: '#f59e0b22' }} textStyle={{ color: '#f59e0b', fontWeight: '700' }}>
                  Chưa check-in
                </Chip>
              )}
            </View>
          </SectionCard>
        ) : null}

        {patron?.password_auto_generated ? (
          <SectionCard
            title="Mật khẩu mặc định"
            icon="shield-alert"
            accentColor={theme.colors.tertiary}
            right={
              <Button mode="contained-tonal" compact onPress={() => navigation.navigate('ChangePassword')}>
                Đổi
              </Button>
            }
          >
            <Text variant="bodySmall" style={styles.mutedText}>
              Đổi mật khẩu để bảo mật tài khoản.
            </Text>
          </SectionCard>
        ) : null}

        {isStaffScanner ? (
          <View style={styles.staffGrid}>
            {staffActions.map((action) => (
              <Pressable
                key={action.route}
                style={({ pressed }) => [
                  styles.staffCard,
                  {
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                    opacity: pressed ? 0.88 : 1,
                  },
                ]}
                onPress={() => {
                  triggerHaptic.selection();
                  void openWithPresenceCheck(action.route);
                }}
              >
                <View style={[styles.staffAccent, { backgroundColor: action.gradient[0] }]} />
                <View style={styles.staffCardInner}>
                  <View style={[styles.staffIcon, { backgroundColor: action.gradient[0] + '18' }]}>
                    <MaterialCommunityIcons name={action.icon as any} size={22} color={action.gradient[0]} />
                  </View>
                  <Text variant="titleSmall" style={styles.staffCardTitle} numberOfLines={2}>
                    {action.title}
                  </Text>
                  <Text variant="bodySmall" style={styles.staffCardDesc} numberOfLines={3}>
                    {action.description}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        ) : (
          <>
            <View style={styles.statsRow}>
              <View style={styles.statFlex}>
                <StatCard
                  label="Đang mượn"
                  value={activeBorrows.length}
                  icon="book-open-variant"
                  gradient={GRADIENTS.indigo}
                />
              </View>
              <View style={styles.statFlex}>
                <StatCard
                  label="Quá hạn"
                  value={overdueCount}
                  icon="alert-circle-outline"
                  gradient={overdueCount > 0 ? GRADIENTS.red : GRADIENTS.emerald}
                />
              </View>
            </View>

            <HomeAchievementCard
              overview={achievementOverview}
              isLoading={achievementLoading}
              isError={achievementError}
              onPressAchievements={() => navigation.navigate('Achievements')}
              onPressBadge={(code) => navigation.navigate('AchievementDetail', { code })}
              onPressActionTarget={() => navigation.navigate('History')}
            />

            <SectionCard
              title="Tham quan Thư viện 3D"
              icon="compass-outline"
              accentColor={theme.colors.secondary}
              right={
                <Button mode="contained-tonal" compact onPress={() => navigation.navigate('LibraryTour')}>
                  Khám phá
                </Button>
              }
            >
              <Text variant="bodySmall" style={styles.mutedText}>
                Trải nghiệm không gian thư viện thực tế ảo 360 độ trực quan sinh động.
              </Text>
            </SectionCard>

            <SectionCard
              title="Sách đang mượn"
              icon="bookshelf"
              accentColor={theme.colors.primary}
            >
              {loadError ? (
                <View style={styles.stateContent}>
                  <MaterialCommunityIcons name="cloud-off-outline" size={38} color={theme.colors.onSurfaceVariant} />
                  <Text variant="titleSmall" style={styles.cardTitle}>Không thể kết nối server</Text>
                  <Text variant="bodySmall" style={styles.stateDescription} selectable>{loadError}</Text>
                  <Button mode="outlined" icon="refresh" onPress={() => refetchBorrows()}>Thử lại</Button>
                </View>
              ) : activeBorrows.length === 0 ? (
                <EmptyState icon="bookshelf" message="Bạn chưa mượn cuốn sách nào" />
              ) : (
                <View style={styles.borrowList}>
                  {activeBorrows.map((record) => {
                    const daysLeft = getDaysUntil(record.due_at);
                    const overdue = daysLeft < 0;
                    return (
                      <Surface key={record.id} style={[styles.borrowCard, { borderColor: theme.colors.outline }]} elevation={0}>
                        <View style={[styles.borrowAccent, { backgroundColor: overdue ? theme.colors.error : GRADIENTS.emerald[0] }]} />
                        <View style={styles.borrowContent}>
                          {record.book?.cover_url ? (
                            <Image source={{ uri: record.book.cover_url }} style={styles.bookCover} />
                          ) : (
                            <View style={[styles.bookCoverPlaceholder, { backgroundColor: theme.colors.surfaceVariant }]}>
                              <MaterialCommunityIcons name="book-variant" size={24} color={theme.colors.onSurfaceVariant} />
                            </View>
                          )}
                          <View style={styles.borrowInfo}>
                            <View style={styles.borrowHeader}>
                              <Text variant="titleSmall" style={styles.cardTitle} numberOfLines={2}>
                                {record.book?.title || record.book_id}
                              </Text>
                              <Chip
                                compact
                                style={overdue ? styles.errorChip : styles.successChip}
                                textStyle={overdue ? styles.errorChipText : styles.successChipText}
                              >
                                {overdue ? 'Quá hạn' : `Còn ${daysLeft} ngày`}
                              </Chip>
                            </View>
                            {record.book?.author ? (
                              <Text variant="bodySmall" style={styles.mutedText} numberOfLines={1}>{record.book.author}</Text>
                            ) : null}
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                              <Text variant="bodySmall" style={styles.mutedText}>Hạn trả: {formatDate(record.due_at)}</Text>
                              {!overdue && (
                                <Button
                                  mode="contained-tonal"
                                  compact
                                  loading={renewingId === record.id}
                                  disabled={renewingId === record.id}
                                  icon="calendar-refresh"
                                  onPress={() => handleRenew(record)}
                                  style={{ borderRadius: 8 }}
                                  labelStyle={{ fontSize: 11 }}
                                >
                                  Gia hạn
                                </Button>
                              )}
                            </View>
                          </View>
                        </View>
                      </Surface>
                    );
                  })}
                </View>
              )}
            </SectionCard>
          </>
        )}
      </ScrollView>
      <BadgeUnlockModal
        notification={pendingUnlock}
        badgeName={pendingUnlockName}
        onAcknowledge={handleAcknowledgeUnlock}
      />
    </SafeAreaView>
  );
}

function createStyles(theme: AppTheme) {
  const success = theme.dark ? '#4A8C5C' : '#067647';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    flex: {
      flex: 1,
    },
    content: {
      padding: 16,
      paddingBottom: 28,
      gap: 12,
    },
    mutedText: {
      color: theme.colors.onSurfaceVariant,
      marginHorizontal: 16
    },
    cardTitle: {
      color: theme.colors.onSurface,
      fontWeight: '800',
    },
    quickActionsContainer: {
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 12,
      alignItems: 'center',
    },

    /* staff grid */
    staffGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    staffCard: {
      flexBasis: '47%',
      flexGrow: 1,
      minWidth: 145,
      borderRadius: 16,
      overflow: 'hidden',
      borderWidth: 0,
      backgroundColor: theme.colors.surface,
    },
    staffAccent: {
      height: 3,
    },
    staffCardInner: {
      padding: 14,
      gap: 6,
    },
    staffIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
    staffCardTitle: {
      color: theme.colors.onSurface,
      fontWeight: '800',
    },
    staffCardDesc: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 18,
    },

    /* stats */
    statsRow: {
      flexDirection: 'row',
      gap: 12,
    },
    statFlex: {
      flex: 1,
    },

    /* state card inside section */
    stateContent: {
      alignItems: 'center',
      gap: 10,
      paddingVertical: 18,
    },
    stateDescription: {
      color: theme.colors.onSurfaceVariant,
      textAlign: 'center',
    },

    /* borrow list */
    borrowList: {
      gap: 10,
      paddingBottom: 4,
    },

    /* access realtime feed */
    accessList: {
      gap: 10,
      paddingVertical: 4,
    },
    accessRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 6,
    },
    accessInfo: {
      flex: 1,
      gap: 2,
    },
    borrowCard: {
      borderRadius: 16,
      overflow: 'hidden',
      borderWidth: 0,
      backgroundColor: theme.colors.surface,
    },
    borrowAccent: {
      height: 3,
    },
    borrowContent: {
      flexDirection: 'row',
      gap: 12,
      padding: 14,
    },
    bookCover: {
      width: 58,
      height: 82,
      borderRadius: 8,
    },
    bookCoverPlaceholder: {
      width: 58,
      height: 82,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    borrowInfo: {
      flex: 1,
      gap: 5,
    },
    borrowHeader: {
      gap: 8,
    },
    successChip: {
      alignSelf: 'flex-start',
      backgroundColor: `${success}22`,
    },
    successChipText: {
      color: success,
      fontWeight: '800',
    },
    errorChip: {
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.errorContainer,
    },
    errorChipText: {
      color: theme.colors.error,
      fontWeight: '800',
    },
  });
}
