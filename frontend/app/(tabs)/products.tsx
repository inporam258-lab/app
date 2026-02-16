import { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { Text, Card, Input, Button, Overlay } from '@rneui/themed';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { addProduct, getProducts, deleteProduct } from '../../utils/database';
import { useFocusEffect } from 'expo-router';

export default function Products() {
  const [products, setProducts] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);

  const loadProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [])
  );

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleAddProduct = async () => {
    if (!name.trim() || !price || !category.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      await addProduct(name.trim(), parseFloat(price), category.trim(), image);
      setName('');
      setPrice('');
      setCategory('');
      setImage('');
      setShowAddModal(false);
      loadProducts();
      Alert.alert('Success', 'Product added successfully');
    } catch (error) {
      console.error('Error adding product:', error);
      Alert.alert('Error', 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = (id: number, name: string) => {
    Alert.alert('Delete Product', `Are you sure you want to delete ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteProduct(id);
            loadProducts();
            Alert.alert('Success', 'Product deleted successfully');
          } catch (error) {
            console.error('Error deleting product:', error);
            Alert.alert('Error', 'Failed to delete product');
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {products.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cube-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>No products yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add your first product</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {products.map((product) => (
              <Card key={product.id} containerStyle={styles.productCard}>
                {product.image ? (
                  <Image source={{ uri: product.image }} style={styles.productImage} />
                ) : (
                  <View style={styles.placeholderImage}>
                    <Ionicons name="image-outline" size={40} color="#9CA3AF" />
                  </View>
                )}
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.productCategory}>{product.category}</Text>
                  <Text style={styles.productPrice}>₹{product.price}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleDeleteProduct(product.id, product.name)}
                  style={styles.deleteButton}
                >
                  <Ionicons name="trash" size={18} color="#EF4444" />
                </TouchableOpacity>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setShowAddModal(true)}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Overlay
        isVisible={showAddModal}
        onBackdropPress={() => setShowAddModal(false)}
        overlayStyle={styles.modal}
      >
        <ScrollView>
          <Text h4 style={styles.modalTitle}>Add Product</Text>
          <Input
            placeholder="Product Name"
            value={name}
            onChangeText={setName}
            leftIcon={<Ionicons name="cube" size={20} color="#9CA3AF" />}
          />
          <Input
            placeholder="Price"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            leftIcon={<Ionicons name="cash" size={20} color="#9CA3AF" />}
          />
          <Input
            placeholder="Category"
            value={category}
            onChangeText={setCategory}
            leftIcon={<Ionicons name="pricetag" size={20} color="#9CA3AF" />}
          />
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            {image ? (
              <Image source={{ uri: image }} style={styles.selectedImage} />
            ) : (
              <View style={styles.imagePickerContent}>
                <Ionicons name="camera" size={32} color="#8B5CF6" />
                <Text style={styles.imagePickerText}>Select Image</Text>
              </View>
            )}
          </TouchableOpacity>
          <View style={styles.modalButtons}>
            <Button
              title="Cancel"
              onPress={() => {
                setShowAddModal(false);
                setName('');
                setPrice('');
                setCategory('');
                setImage('');
              }}
              buttonStyle={styles.cancelButton}
              containerStyle={styles.buttonContainer}
            />
            <Button
              title="Add"
              onPress={handleAddProduct}
              loading={loading}
              buttonStyle={styles.addButton}
              containerStyle={styles.buttonContainer}
            />
          </View>
        </ScrollView>
      </Overlay>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
    padding: 10,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48%',
    borderRadius: 12,
    marginBottom: 10,
    padding: 10,
  },
  productImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 10,
  },
  placeholderImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  productInfo: {
    marginBottom: 5,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 3,
  },
  productCategory: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 5,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B5CF6',
  },
  deleteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 6,
    elevation: 2,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  modal: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    color: '#8B5CF6',
    marginBottom: 20,
  },
  imagePicker: {
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    borderRadius: 8,
    overflow: 'hidden',
  },
  imagePickerContent: {
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePickerText: {
    marginTop: 8,
    color: '#8B5CF6',
    fontSize: 14,
  },
  selectedImage: {
    width: '100%',
    height: 150,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  buttonContainer: {
    flex: 1,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#9CA3AF',
    borderRadius: 8,
  },
  addButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
  },
});