import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

interface UserProfile {
  company: string;
  department: string;
  position: string;
  phone: string;
  carModel: string;
  carNumber: string;
}

const PROFILE_STORAGE_KEY = 'user_profile';
const DEFAULT_PROFILE: UserProfile = {
  company: '',
  department: '',
  position: '',
  phone: '',
  carModel: '',
  carNumber: '',
};

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [tempProfile, setTempProfile] = useState<UserProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (data) {
        const loadedProfile = JSON.parse(data);
        setProfile(loadedProfile);
        setTempProfile(loadedProfile);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const handleSave = async () => {
    try {
      await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(tempProfile));
      setProfile(tempProfile);
      setIsEditing(false);
      Alert.alert('성공', '프로필이 저장되었습니다');
    } catch (error) {
      Alert.alert('오류', '프로필 저장에 실패했습니다');
    }
  };

  const handleCancel = () => {
    setTempProfile(profile);
    setIsEditing(false);
  };

  const updateTempProfile = (key: keyof UserProfile, value: string) => {
    setTempProfile({ ...tempProfile, [key]: value });
  };

  const ProfileField = ({
    label,
    value,
    onChangeText,
    placeholder,
    icon,
  }: {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    icon: string;
  }) => (
    <View style={styles.fieldContainer}>
      <View style={styles.fieldHeader}>
        <MaterialIcons name={icon as any} size={20} color="#2196F3" />
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      {isEditing ? (
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
        />
      ) : (
        <Text style={styles.fieldValue}>{value || '-'}</Text>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerSection}>
        <MaterialIcons name="person-circle" size={80} color="#2196F3" />
        <Text style={styles.headerTitle}>프로필 관리</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>개인 정보</Text>
        <ProfileField
          label="회사명"
          value={isEditing ? tempProfile.company : profile.company}
          onChangeText={value => updateTempProfile('company', value)}
          placeholder="회사명을 입력하세요"
          icon="business"
        />
        <ProfileField
          label="부서"
          value={isEditing ? tempProfile.department : profile.department}
          onChangeText={value => updateTempProfile('department', value)}
          placeholder="부서를 입력하세요"
          icon="group"
        />
        <ProfileField
          label="직급"
          value={isEditing ? tempProfile.position : profile.position}
          onChangeText={value => updateTempProfile('position', value)}
          placeholder="직급을 입력하세요"
          icon="badge"
        />
        <ProfileField
          label="연락처"
          value={isEditing ? tempProfile.phone : profile.phone}
          onChangeText={value => updateTempProfile('phone', value)}
          placeholder="010-0000-0000"
          icon="phone"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>차량 정보</Text>
        <ProfileField
          label="차량 모델"
          value={isEditing ? tempProfile.carModel : profile.carModel}
          onChangeText={value => updateTempProfile('carModel', value)}
          placeholder="예: 쏘나타, 아반떼"
          icon="directions-car"
        />
        <ProfileField
          label="차량 번호"
          value={isEditing ? tempProfile.carNumber : profile.carNumber}
          onChangeText={value => updateTempProfile('carNumber', value)}
          placeholder="예: 12가 3456"
          icon="confirmation-number"
        />
      </View>

      {/* 프로필 요약 */}
      {!isEditing && (profile.company || profile.department || profile.phone) && (
        <View style={styles.summarySection}>
          <Text style={styles.summaryTitle}>프로필 요약</Text>
          <View style={styles.summaryCard}>
            {profile.company && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>회사:</Text>
                <Text style={styles.summaryValue}>{profile.company}</Text>
              </View>
            )}
            {profile.department && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>부서:</Text>
                <Text style={styles.summaryValue}>{profile.department}</Text>
              </View>
            )}
            {profile.position && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>직급:</Text>
                <Text style={styles.summaryValue}>{profile.position}</Text>
              </View>
            )}
            {profile.carModel && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>차량:</Text>
                <Text style={styles.summaryValue}>{profile.carModel}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* 버튼 */}
      <View style={styles.buttonContainer}>
        {!isEditing ? (
          <TouchableOpacity
            style={[styles.button, styles.editButton]}
            onPress={() => setIsEditing(true)}
          >
            <MaterialIcons name="edit" size={20} color="white" />
            <Text style={styles.buttonText}>수정</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleCancel}
            >
              <MaterialIcons name="close" size={20} color="white" />
              <Text style={styles.buttonText}>취소</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
            >
              <MaterialIcons name="check" size={20} color="white" />
              <Text style={styles.buttonText}>저장</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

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
  headerSection: {
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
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
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#2196F3',
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  fieldValue: {
    fontSize: 14,
    color: '#666',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    fontSize: 14,
    color: '#333',
  },
  summarySection: {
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
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  summaryRow: {
    flexDirection: 'row',
    marginVertical: 6,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    width: 50,
  },
  summaryValue: {
    fontSize: 12,
    color: '#333',
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  editButton: {
    backgroundColor: '#2196F3',
  },
  cancelButton: {
    backgroundColor: '#999',
    flex: 0.5,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    flex: 0.5,
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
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
