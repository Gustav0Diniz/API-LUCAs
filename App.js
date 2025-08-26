import React, { useState, useEffect, useRef } from "react";
import { 
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Image, ScrollView, Animated, Dimensions, ActivityIndicator, Platform 
} from 'react-native';
import { launchImageLibrary, launchCamera } from "react-native-image-picker";
import Ionicons from 'react-native-vector-icons/Ionicons';

export default function App() {
  const [photo, setPhoto] = useState(null);
  const [editedPhoto, setEditedPhoto] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fadeAnim = useState(new Animated.Value(0))[0];
  const filterPanelAnim = useState(new Animated.Value(0))[0];
  const [windowWidth, setWindowWidth] = useState(Dimensions.get('window').width);
  const isWeb = Platform.OS === 'web';
  const fileInputRef = useRef(null);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setWindowWidth(window.width);
    });
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    Animated.timing(filterPanelAnim, {
      toValue: showFilters ? 1 : 0,
      duration: 300,
      useNativeDriver: !isWeb,
    }).start();
  }, [showFilters]);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const imageUrl = URL.createObjectURL(file);
    setPhoto({ uri: imageUrl, fileName: file.name });
    setEditedPhoto(null);
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: !isWeb }).start();
  };

  const openAlbum = () => {
    if (isWeb && fileInputRef.current) return fileInputRef.current.click();
    launchImageLibrary({ mediaType: "photo", quality: 0.8 }, (response) => {
      if (!response.didCancel && !response.error) {
        setPhoto(response.assets[0]);
        setEditedPhoto(null);
        fadeAnim.setValue(0);
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: !isWeb }).start();
      }
    });
  };

  const openCamera = async () => {
    const response = await launchCamera({ mediaType: "photo", quality: 0.8 });
    if (!response.didCancel && !response.error) {
      setPhoto(response.assets[0]);
      setEditedPhoto(null);
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: !isWeb }).start();
    }
  };

  const filters = [
    { name: 'Ghibli' },
    { name: 'Pixel' },
    { name: 'Bobbie' },
    { name: 'Cyber' },
    { name: 'Pistache' },
    { name: 'Vintage' },
    { name: 'Mono' },
  ];

  const applyFilter = (filterName) => {
    setSelectedFilter(filterName);
    setEditedPhoto(photo?.uri); // Simulação
    setShowFilters(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      {isWeb && <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept="image/*" onChange={handleFileSelect} />}

      <View style={styles.header}>
        <Text style={styles.title}>Fresh AI Filters</Text>
        <Text style={styles.subtitle}>Transforme suas fotos de forma elegante</Text>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity style={[styles.button, { backgroundColor: '#B5EAEA' }]} onPress={openAlbum}>
          <Ionicons name="images" size={20} color="#333" />
          <Text style={styles.buttonText}>Álbum</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, { backgroundColor: '#FFDAC1' }]} onPress={openCamera}>
          <Ionicons name="camera" size={20} color="#333" />
          <Text style={styles.buttonText}>Camera</Text>
        </TouchableOpacity>
      </View>

      {(photo || editedPhoto) && (
        <Animated.View style={[styles.imageContainer, { opacity: fadeAnim }]}>
          <Image 
            source={{ uri: editedPhoto || photo.uri }} 
            style={styles.image} 
            resizeMode="cover"
          />
          {isLoading && <ActivityIndicator style={styles.loading} size="large" color="#333" />}
        </Animated.View>
      )}

      <TouchableOpacity style={styles.toggleFiltersButton} onPress={() => setShowFilters(!showFilters)}>
        <Text style={styles.toggleFiltersText}>{showFilters ? "Ocultar Filtros" : "Mostrar Filtros"}</Text>
      </TouchableOpacity>

      <Animated.View style={[styles.filtersContainer, { 
        height: filterPanelAnim.interpolate({ inputRange: [0,1], outputRange: [0, 100] }),
        opacity: filterPanelAnim,
      }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {filters.map((f, i) => (
            <TouchableOpacity key={i} style={[
              styles.filterButton, 
              selectedFilter === f.name && { backgroundColor: '#FFD700' }
            ]} onPress={() => applyFilter(f.name)}>
              <Text style={styles.filterText}>{f.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9F9', alignItems: 'center', padding: 16 },
  header: { marginTop: 20, marginBottom: 20, alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '600', color: '#333' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  buttons: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  button: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 16 },
  buttonText: { marginLeft: 8, fontSize: 14, color: '#333', fontWeight: '500' },
  imageContainer: { width: '100%', alignItems: 'center', marginBottom: 20 },
  image: { width: 320, height: 320, borderRadius: 16 },
  loading: { position: 'absolute', top: '50%' },
  toggleFiltersButton: { padding: 12, backgroundColor: '#C7CEEA', borderRadius: 16, marginBottom: 10 },
  toggleFiltersText: { color: '#333', fontWeight: '500' },
  filtersContainer: { width: '100%', overflow: 'hidden' },
  filterScroll: { flexDirection: 'row', gap: 12, paddingVertical: 10 },
  filterButton: { alignItems: 'center', justifyContent: 'center', width: 70, height: 70, borderRadius: 12, backgroundColor: '#E8F1F2' },
  filterText: { fontSize: 12, color: '#333', fontWeight: '500' },
});
