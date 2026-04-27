import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet, FlatList, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import * as Sharing from 'react-native-share';

interface DistanceRecord {
  id: string;
  distance: number;
  date: string;
  memo: string;
  timestamp: number;
}

interface DailyCalculation {
  date: string;
  distance: number;
  fuelCost: number;
  depreciationCost: number;
  totalCost: number;
}

const DISTANCE_STORAGE_KEY = 'distance_records';
const FUEL_STORAGE_KEY = 'fuel_calculations';
const FUEL_EFFICIENCY = 11.4;
const DEPRECIATION_RATE = 74;

export default function FuelScreen() {
  const [distanceInput, setDistanceInput] = useState('');
  const [fuelPrice, setFuelPrice] = useState('');
  const [distanceRecords, setDistanceRecords] = useState<DistanceRecord[]>([]);
  const [selectedRecords, setSelectedRecords] = useState<Set<string>>(new Set());
  const [showSelector, setShowSelector] = useState(false);
  const [dailyCalculations, setDailyCalculations] = useState<DailyCalculation[]>([]);
  const [singleResult, setSingleResult] = useState<{
    fuelCost: number;
    depreciationCost: number;
    totalCost: number;
  } | null>(null);
  const [calculations, setCalculations] = useState<any[]>([]);

  useEffect(() => {
    loadDistanceRecords();
    loadCalculations();
  }, []);

  const loadDistanceRecords = async () => {
    try {
      const data = await AsyncStorage.getItem(DISTANCE_STORAGE_KEY);
      if (data) {
        setDistanceRecords(JSON.parse(data));
      }
    } catch (error) {
      console.error('Failed to load distance records:', error);
    }
  };

  const loadCalculations = async () => {
    try {
      const data = await AsyncStorage.getItem(FUEL_STORAGE_KEY);
      if (data) {
        setCalculations(JSON.parse(data));
      }
    } catch (error) {
      console.error('Failed to load calculations:', error);
    }
  };

  const toggleRecordSelection = (recordId: string) => {
    const newSelected = new Set(selectedRecords);
    if (newSelected.has(recordId)) {
      newSelected.delete(recordId);
    } else {
      newSelected.add(recordId);
    }
    setSelectedRecords(newSelected);
  };

  const getSelectedDistance = () => {
    return distanceRecords
      .filter(r => selectedRecords.has(r.id))
      .reduce((sum, r) => sum + r.distance, 0);
  };

  const calculateByDate = () => {
    if (selectedRecords.size === 0 || !fuelPrice) {
      Alert.alert('오류', '거리를 선택하고 유류단가를 입력해주세요');
      return;
    }

    const price = parseFloat(fuelPrice);
    const selected = distanceRecords.filter(r => selectedRecords.has(r.id));
    
    const grouped = new Map<string, DistanceRecord[]>();
    selected.forEach(record => {
      if (!grouped.has(record.date)) {
        grouped.set(record.date, []);
      }
      grouped.get(record.date)!.push(record);
    });

    const dailyCalcs: DailyCalculation[] = [];
    grouped.forEach((records, date) => {
      const distance = records.reduce((sum, r) => sum + r.distance, 0);
      const fuelCost = (distance * price) / FUEL_EFFICIENCY;
      const depreciationCost = distance * DEPRECIATION_RATE;
      const totalCost = fuelCost + depreciationCost;

      dailyCalcs.push({
        date,
        distance,
        fuelCost,
        depreciationCost,
        totalCost,
      });
    });

    dailyCalcs.sort((a, b) => a.date.localeCompare(b.date));
    setDailyCalculations(dailyCalcs);
    setSingleResult(null);
  };

  const calculateSingle = () => {
    const distance = parseFloat(distanceInput);
    const price = parseFloat(fuelPrice);

    if (!distance || !price) {
      Alert.alert('오류', '거리와 유류단가를 입력해주세요');
      return;
    }

    const fuelCost = (distance * price) / FUEL_EFFICIENCY;
    const depreciationCost = distance * DEPRECIATION_RATE;
    const totalCost = fuelCost + depreciationCost;

    setSingleResult({ fuelCost, depreciationCost, totalCost });
    setDailyCalculations([]);
  };

  const handleCalculate = () => {
    if (selectedRecords.size > 0) {
      calculateByDate();
    } else {
      calculateSingle();
    }
  };

  const exportToCSV = async () => {
    try {
      let csvContent = '날짜,거리(km),유류비(원),차량감가(원),합계(원)\n';

      if (dailyCalculations.length > 0) {
        dailyCalculations.forEach(calc => {
          csvContent += `${calc.date},${calc.distance.toFixed(2)},${Math.round(calc.fuelCost)},${Math.round(calc.depreciationCost)},${Math.round(calc.totalCost)}\n`;
        });

        const totalDistance = dailyCalculations.reduce((sum, c) => sum + c.distance, 0);
        const totalFuelCost = dailyCalculations.reduce((sum, c) => sum + c.fuelCost, 0);
        const totalDepreciation = dailyCalculations.reduce((sum, c) => sum + c.depreciationCost, 0);
        const totalCost = dailyCalculations.reduce((sum, c) => sum + c.totalCost, 0);

        csvContent += `합계,${totalDistance.toFixed(2)},${Math.round(totalFuelCost)},${Math.round(totalDepreciation)},${Math.round(totalCost)}\n`;
      }

      const now = new Date().toISOString().split('T')[0];
      await Sharing.open({
        url: `data:text/csv;base64,${Buffer.from(csvContent).toString('base64')}`,
        filename: `출장비용정산_${now}.csv`,
        type: 'text/csv',
      });
    } catch (error) {
      Alert.alert('오류', '내보내기에 실패했습니다');
    }
  };

  const saveCalculation = async () => {
    try {
      const distance = selectedRecords.size > 0 ? getSelectedDistance() : parseFloat(distanceInput);
      const price = parseFloat(fuelPrice);

      if (!distance || !price) {
        Alert.alert('오류', '거리와 유류단가를 입력해주세요');
        return;
      }

      const newCalc = {
        id: Date.now().toString(),
        totalDistance: distance,
        fuelPrice: price,
        createdAt: new Date().toISOString(),
      };

      const updatedCalcs = [newCalc, ...calculations];
      await AsyncStorage.setItem(FUEL_STORAGE_KEY, JSON.stringify(updatedCalcs));
      setCalculations(updatedCalcs);

      Alert.alert('성공', '계산 결과가 저장되었습니다');
      setDistanceInput('');
      setFuelPrice('');
      setSelectedRecords(new Set());
      setSingleResult(null);
      setDailyCalculations([]);
    } catch (error) {
      Alert.alert('오류', '저장에 실패했습니다');
    }
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('ko-KR', { style: 'currency', currency: 'KRW' });
  };

  return (
    <ScrollView style={styles.container}>
      {/* 이동거리 입력 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>이동거리</Text>
        <TextInput
          style={styles.input}
          placeholder="거리 입력 (km)"
          keyboardType="decimal-pad"
          value={distanceInput}
          onChangeText={setDistanceInput}
          editable={selectedRecords.size === 0}
        />
        <TouchableOpacity
          style={[styles.button, selectedRecords.size > 0 && styles.buttonActive]}
          onPress={() => setShowSelector(!showSelector)}
        >
          <MaterialIcons name="check-circle" size={20} color="white" />
          <Text style={styles.buttonText}>
            {selectedRecords.size > 0 ? `${selectedRecords.size}개 선택됨` : '거리 선택'}
          </Text>
        </TouchableOpacity>

        {showSelector && (
          <View style={styles.selectorContainer}>
            {distanceRecords.length === 0 ? (
              <Text style={styles.emptyText}>기록이 없습니다</Text>
            ) : (
              <FlatList
                scrollEnabled={false}
                data={distanceRecords}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.recordItem,
                      selectedRecords.has(item.id) && styles.recordItemSelected,
                    ]}
                    onPress={() => toggleRecordSelection(item.id)}
                  >
                    <MaterialIcons
                      name={selectedRecords.has(item.id) ? 'check-box' : 'check-box-outline-blank'}
                      size={20}
                      color={selectedRecords.has(item.id) ? '#2196F3' : '#999'}
                    />
                    <View style={styles.recordItemContent}>
                      <Text style={styles.recordDistance}>{item.distance.toFixed(2)} km</Text>
                      <Text style={styles.recordDate}>{item.date}</Text>
                      {item.memo && <Text style={styles.recordMemo}>{item.memo}</Text>}
                    </View>
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        )}

        {selectedRecords.size > 0 && (
          <View style={styles.selectedSummary}>
            <Text style={styles.selectedLabel}>선택된 항목 ({selectedRecords.size}개)</Text>
            <Text style={styles.selectedValue}>{getSelectedDistance().toFixed(2)} km</Text>
          </View>
        )}
      </View>

      {/* 유류단가 입력 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>유류단가</Text>
        <TextInput
          style={styles.input}
          placeholder="유류단가 입력 (원/L)"
          keyboardType="decimal-pad"
          value={fuelPrice}
          onChangeText={setFuelPrice}
        />
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>기본연비: {FUEL_EFFICIENCY} km/L (고정)</Text>
          <Text style={styles.infoText}>차량감가: {DEPRECIATION_RATE} 원/km (고정)</Text>
        </View>
      </View>

      {/* 계산 버튼 */}
      <TouchableOpacity style={[styles.button, styles.calculateButton]} onPress={handleCalculate}>
        <MaterialIcons name="calculate" size={20} color="white" />
        <Text style={styles.buttonText}>계산</Text>
      </TouchableOpacity>

      {/* 날짜별 계산 결과 */}
      {dailyCalculations.length > 0 && (
        <View style={styles.resultSection}>
          <Text style={styles.sectionTitle}>날짜별 계산 결과</Text>
          {dailyCalculations.map((calc, idx) => (
            <View key={idx} style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <Text style={styles.resultDate}>{calc.date}</Text>
                <Text style={styles.resultTotal}>{formatCurrency(calc.totalCost)}</Text>
              </View>
              <View style={styles.resultDetails}>
                <Text style={styles.resultDetail}>거리: {calc.distance.toFixed(2)} km</Text>
                <Text style={styles.resultDetail}>유류비: {formatCurrency(calc.fuelCost)}</Text>
                <Text style={styles.resultDetail}>차량감가: {formatCurrency(calc.depreciationCost)}</Text>
              </View>
            </View>
          ))}

          {/* 총액 요약 */}
          <View style={styles.totalSection}>
            <Text style={styles.totalTitle}>출장 총액</Text>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>총 거리</Text>
              <Text style={styles.totalValue}>
                {dailyCalculations.reduce((sum, c) => sum + c.distance, 0).toFixed(2)} km
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>유류비</Text>
              <Text style={styles.totalValue}>
                {formatCurrency(dailyCalculations.reduce((sum, c) => sum + c.fuelCost, 0))}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>차량감가</Text>
              <Text style={styles.totalValue}>
                {formatCurrency(dailyCalculations.reduce((sum, c) => sum + c.depreciationCost, 0))}
              </Text>
            </View>
            <View style={styles.totalRowFinal}>
              <Text style={styles.totalLabelFinal}>최종 금액</Text>
              <Text style={styles.totalValueFinal}>
                {formatCurrency(dailyCalculations.reduce((sum, c) => sum + c.totalCost, 0))}
              </Text>
            </View>
            <View style={styles.actionButtons}>
              <TouchableOpacity style={[styles.button, styles.exportButton]} onPress={exportToCSV}>
                <MaterialIcons name="download" size={20} color="white" />
                <Text style={styles.buttonText}>내보내기</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={saveCalculation}>
                <MaterialIcons name="save" size={20} color="white" />
                <Text style={styles.buttonText}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* 단일 계산 결과 */}
      {singleResult && (
        <View style={styles.resultSection}>
          <Text style={styles.sectionTitle}>계산 결과</Text>
          <View style={styles.resultCard}>
            <View style={styles.resultDetail}>
              <Text style={styles.resultLabel}>유류비</Text>
              <Text style={styles.resultValue}>{formatCurrency(singleResult.fuelCost)}</Text>
            </View>
            <View style={styles.resultDetail}>
              <Text style={styles.resultLabel}>차량감가</Text>
              <Text style={styles.resultValue}>{formatCurrency(singleResult.depreciationCost)}</Text>
            </View>
            <View style={[styles.resultDetail, styles.resultDetailFinal]}>
              <Text style={styles.resultLabelFinal}>최종 금액</Text>
              <Text style={styles.resultValueFinal}>{formatCurrency(singleResult.totalCost)}</Text>
            </View>
          </View>
          <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={saveCalculation}>
            <MaterialIcons name="save" size={20} color="white" />
            <Text style={styles.buttonText}>저장</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 계산 이력 */}
      {calculations.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>계산 이력</Text>
          <FlatList
            scrollEnabled={false}
            data={calculations.slice(0, 5)}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={styles.historyCard}>
                <Text style={styles.historyDistance}>{item.totalDistance.toFixed(2)} km</Text>
                <Text style={styles.historyDate}>{new Date(item.createdAt).toLocaleString('ko-KR')}</Text>
              </View>
            )}
          />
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#999',
    marginVertical: 8,
  },
  buttonActive: {
    backgroundColor: '#2196F3',
  },
  calculateButton: {
    backgroundColor: '#4CAF50',
    marginBottom: 16,
  },
  exportButton: {
    backgroundColor: '#FF9800',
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
  selectorContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    maxHeight: 200,
    marginBottom: 12,
  },
  recordItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  recordItemSelected: {
    backgroundColor: '#f0f8ff',
  },
  recordItemContent: {
    flex: 1,
    marginLeft: 12,
  },
  recordDistance: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  recordDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  recordMemo: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  selectedSummary: {
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  selectedLabel: {
    fontSize: 12,
    color: '#666',
  },
  selectedValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
    marginTop: 4,
  },
  infoBox: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    marginVertical: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    paddingVertical: 16,
  },
  resultSection: {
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
  resultCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  resultTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  resultDetails: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
  resultDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  resultDetailFinal: {
    backgroundColor: '#e3f2fd',
    padding: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  resultLabel: {
    fontSize: 12,
    color: '#666',
  },
  resultLabelFinal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  resultValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  resultValueFinal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  totalSection: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  totalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  totalRowFinal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.3)',
  },
  totalLabel: {
    fontSize: 14,
    color: 'white',
  },
  totalLabelFinal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  totalValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
  totalValueFinal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 12,
  },
  historyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  historyDistance: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  historyDate: {
    fontSize: 12,
    color: '#999',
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
