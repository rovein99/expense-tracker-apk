import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet, FlatList } from 'react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

interface DistanceRecord {
  id: string;
  distance: number;
  date: string;
  memo: string;
  timestamp: number;
}

interface DailyStats {
  date: string;
  totalDistance: number;
  records: DistanceRecord[];
}

const STORAGE_KEY = 'distance_records';
const LOCATION_TASK_NAME = 'background-location-task';

export default function DistanceScreen() {
  const [isTracking, setIsTracking] = useState(false);
  const [startLocation, setStartLocation] = useState<Location.LocationObject | null>(null);
  const [currentDistance, setCurrentDistance] = useState(0);
  const [records, setRecords] = useState<DistanceRecord[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<DistanceRecord | null>(null);
  const [memo, setMemo] = useState('');

  useEffect(() => {
    loadRecords();
    requestLocationPermission();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [records]);

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('위치 권한 필요', '앱이 정상 작동하려면 위치 권한이 필요합니다.');
    }
  };

  const startTracking = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setStartLocation(location);
      setCurrentDistance(0);
      setIsTracking(true);
    } catch (error) {
      Alert.alert('오류', '위치를 가져올 수 없습니다.');
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // 지구 반지름 (km)
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const stopTracking = async () => {
    try {
      const endLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      if (startLocation) {
        const distance = calculateDistance(
          startLocation.coords.latitude,
          startLocation.coords.longitude,
          endLocation.coords.latitude,
          endLocation.coords.longitude
        );

        const newRecord: DistanceRecord = {
          id: Date.now().toString(),
          distance: Math.round(distance * 100) / 100,
          date: new Date().toLocaleDateString('ko-KR'),
          memo: '',
          timestamp: Date.now(),
        };

        const updatedRecords = [newRecord, ...records];
        setRecords(updatedRecords);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
        
        setIsTracking(false);
        setStartLocation(null);
        setCurrentDistance(0);
        
        Alert.alert('완료', `${distance.toFixed(2)} km 기록되었습니다.`);
      }
    } catch (error) {
      Alert.alert('오류', '거리 계산에 실패했습니다.');
    }
  };

  const loadRecords = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsedRecords = JSON.parse(data);
        // 2개월 이상 된 데이터 삭제
        const twoMonthsAgo = Date.now() - 60 * 24 * 60 * 60 * 1000;
        const filteredRecords = parsedRecords.filter((r: DistanceRecord) => r.timestamp > twoMonthsAgo);
        setRecords(filteredRecords);
        if (filteredRecords.length !== parsedRecords.length) {
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredRecords));
        }
      }
    } catch (error) {
      console.error('Failed to load records:', error);
    }
  };

  const calculateStats = () => {
    const today = new Date();
    const todayStr = today.toLocaleDateString('ko-KR');
    
    // 오늘 하루 거리
    const todayRecords = records.filter(r => r.date === todayStr);
    const todayDistance = todayRecords.reduce((sum, r) => sum + r.distance, 0);

    // 이번 주 거리 (월요일~일요일)
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay() + 1);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const weekRecords = records.filter(r => {
      const recordDate = new Date(r.timestamp);
      return recordDate >= weekStart && recordDate <= weekEnd;
    });
    const weekDistance = weekRecords.reduce((sum, r) => sum + r.distance, 0);

    setDailyStats([
      { date: todayStr, totalDistance: todayDistance, records: todayRecords },
      { date: `${weekStart.toLocaleDateString('ko-KR')} ~ ${weekEnd.toLocaleDateString('ko-KR')}`, totalDistance: weekDistance, records: weekRecords },
    ]);
  };

  const updateMemo = async (recordId: string, newMemo: string) => {
    const updatedRecords = records.map(r =>
      r.id === recordId ? { ...r, memo: newMemo } : r
    );
    setRecords(updatedRecords);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
    setSelectedRecord(null);
    setMemo('');
  };

  const deleteRecord = async (recordId: string) => {
    Alert.alert('삭제', '이 기록을 삭제하시겠습니까?', [
      { text: '취소', onPress: () => {} },
      {
        text: '삭제',
        onPress: async () => {
          const updatedRecords = records.filter(r => r.id !== recordId);
          setRecords(updatedRecords);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      {/* 시작/도착 버튼 */}
      <View style={styles.trackingSection}>
        <Text style={styles.sectionTitle}>거리 측정</Text>
        {!isTracking ? (
          <TouchableOpacity style={[styles.button, styles.startButton]} onPress={startTracking}>
            <MaterialIcons name="play-arrow" size={24} color="white" />
            <Text style={styles.buttonText}>시작</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.button, styles.stopButton]} onPress={stopTracking}>
            <MaterialIcons name="stop" size={24} color="white" />
            <Text style={styles.buttonText}>도착</Text>
          </TouchableOpacity>
        )}
        {isTracking && <Text style={styles.trackingText}>측정 중...</Text>}
      </View>

      {/* 최근 이동거리 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>최근 이동거리</Text>
        {records.length === 0 ? (
          <Text style={styles.emptyText}>기록이 없습니다</Text>
        ) : (
          <FlatList
            scrollEnabled={false}
            data={records.slice(0, 5)}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.recordCard}
                onLongPress={() => {
                  setSelectedRecord(item);
                  setMemo(item.memo);
                }}
              >
                <View style={styles.recordInfo}>
                  <Text style={styles.distance}>{item.distance.toFixed(2)} km</Text>
                  <Text style={styles.date}>{item.date}</Text>
                  {item.memo && <Text style={styles.memo}>{item.memo}</Text>}
                </View>
                <TouchableOpacity onPress={() => deleteRecord(item.id)}>
                  <MaterialIcons name="delete" size={20} color="#ff6b6b" />
                </TouchableOpacity>
              </TouchableOpacity>
            )}
          />
        )}
      </View>

      {/* 통계 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>통계</Text>
        {dailyStats.map((stat, idx) => (
          <View key={idx} style={styles.statCard}>
            <Text style={styles.statLabel}>{stat.date}</Text>
            <Text style={styles.statValue}>{stat.totalDistance.toFixed(2)} km</Text>
          </View>
        ))}
      </View>

      {/* 메모 수정 모달 */}
      {selectedRecord && (
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>메모 추가/편집</Text>
            <Text style={styles.modalDistance}>{selectedRecord.distance.toFixed(2)} km</Text>
            <TextInput
              style={styles.input}
              placeholder="메모를 입력하세요"
              value={memo}
              onChangeText={setMemo}
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setSelectedRecord(null);
                  setMemo('');
                }}
              >
                <Text style={styles.buttonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={() => updateMemo(selectedRecord.id, memo)}
              >
                <Text style={styles.buttonText}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* 저작권 정보 */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Copyright 2026. CHM. CO., LTD. All rights reserved.</Text>
        <Text style={styles.footerText}>제작/유지보수</Text>
        <Text style={styles.footerText}>주식회사 씨에이치엠 현장관리팀 보안담당</Text>
        <Text style={styles.footerText}>한송덕 과장</Text>
        <Text style={styles.footerText}>사용문의/건의</Text>
        <Text style={styles.footerContact}>c02421@i-chm.co.kr</Text>
      </View>
    </ScrollView>
  );
}

import { TextInput } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  trackingSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#f44336',
  },
  cancelButton: {
    backgroundColor: '#999',
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    backgroundColor: '#2196F3',
    flex: 1,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  trackingText: {
    textAlign: 'center',
    color: '#f44336',
    fontSize: 14,
    marginTop: 8,
    fontWeight: 'bold',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    paddingVertical: 16,
  },
  recordCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  recordInfo: {
    flex: 1,
  },
  distance: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  memo: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
  statCard: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
    marginTop: 4,
  },
  modal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    paddingBottom: 32,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalDistance: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
  },
  footer: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    marginTop: 20,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    marginVertical: 2,
  },
  footerContact: {
    fontSize: 11,
    color: '#2196F3',
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '600',
  },
});
