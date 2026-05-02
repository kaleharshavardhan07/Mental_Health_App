import { Platform } from 'react-native';
import apiClient from './client';

export const getDashboard = () => apiClient.get('/api/dashboard');

export const getTestTypes = () => apiClient.get('/api/test/select');

export const getMCQTest = (testType, verified = false) =>
  apiClient.get(`/api/test/mcq/${testType}?verified=${verified}`);

export const submitMCQ = (testType, answers, isRealPatientData) =>
  apiClient.post('/api/test/mcq', { testType, answers, isRealPatientData });

export const skipMCQ = (testType, isRealPatientData) =>
  apiClient.post('/api/test/skip-mcq', { testType, isRealPatientData });

export const getSubjectiveTest = (testId) =>
  apiClient.get(`/api/test/subjective/${testId}`);

export const completeSubjective = (testId) =>
  apiClient.post('/api/test/complete-subjective', { testId });

export const getResults = (testId) =>
  apiClient.get(`/api/test/results/${testId}`);

export const uploadVideo = async (testId, questionId, recordingDuration, videoUri, mimeType = 'video/mp4') => {
  const formData = new FormData();
  formData.append('testId', testId);
  formData.append('questionId', String(questionId));
  formData.append('recordingDuration', String(recordingDuration));

  if (Platform.OS === 'web') {
    // Browsers cannot append { uri, name, type } to FormData. We must fetch the Blob first.
    const response = await fetch(videoUri);
    const blob = await response.blob();
    formData.append('video', blob, `question_${questionId}.mp4`);
  } else {
    // Native apps use the special object format for FormData
    formData.append('video', {
      uri: videoUri,
      name: `question_${questionId}.mp4`,
      type: mimeType,
    });
  }

  return apiClient.post('/api/test/upload-video', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
