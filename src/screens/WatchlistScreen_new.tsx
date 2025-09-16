import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  TextInput, 
  FlatList, 
  Modal,
  RefreshControl 
} from 'react-native';
import { 
  watchlistService, 
  enhancedSearchService, 
  WatchlistDto, 
  WatchlistItemDto, 
  StockSearchDto 
} from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function WatchlistScreen({ navigation }) {
  const [userId, setUserId] = useState<number | null>(null);
  const [watchlists, setWatchlists] = useState<WatchlistDto[]>([]);
  const [selectedWatchlist, setSelectedWatchlist] = useState<WatchlistDto | null>(null);
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<StockSearchDto[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [newWatchlistName, setNewWatchlistName] = useState('');
  const [newWatchlistDescription, setNewWatchlistDescription] = useState('');

  useEffect(() => {
    initializeWatchlists();
  }, []);

  const initializeWatchlists = async () => {
    try {
      setLoading(true);
      
      // Get user ID from storage
      const storedUserId = await AsyncStorage.getItem('userId');
      if (!storedUserId) {
        Alert.alert('Error', 'Please login to view watchlists');
        return;
      }
      
      const userIdNumber = parseInt(storedUserId);
      setUserId(userIdNumber);
      
      await loadWatchlists(userIdNumber);
      
    } catch (error) {
      console.error('Error initializing watchlists:', error);
      Alert.alert('Error', 'Failed to load watchlists');
    } finally {
      setLoading(false);
    }
  };

  const loadWatchlists = async (userIdToUse: number) => {
    try {
      const response = await watchlistService.getUserWatchlists(userIdToUse);
      const userWatchlists = response.data || [];
      setWatchlists(userWatchlists);
      
      // Select first watchlist by default or create a default one
      if (userWatchlists.length > 0) {
        const firstWatchlist = userWatchlists[0];
        setSelectedWatchlist(firstWatchlist);
        await loadWatchlistItems(firstWatchlist.id, userIdToUse);
      } else {
        // Create a default watchlist
        await createDefaultWatchlist(userIdToUse);
      }
    } catch (error) {
      console.error('Error loading watchlists:', error);
      // Create default watchlist on error
      if (userId) {
        await createDefaultWatchlist(userId);
      }
    }
  };

  const createDefaultWatchlist = async (userIdToUse: number) => {
    try {
      const response = await watchlistService.createWatchlist(
        {
          name: 'My Watchlist',
          description: 'Default watchlist for tracking stocks'
        },
        userIdToUse
      );
      
      const newWatchlist = response.data;
      setWatchlists([newWatchlist]);
      setSelectedWatchlist(newWatchlist);
      setWatchlistItems([]);
    } catch (error) {
      console.error('Error creating default watchlist:', error);
    }
  };

  const loadWatchlistItems = async (watchlistId: string, userIdToUse: number) => {
    try {
      const response = await watchlistService.getWatchlistItems(watchlistId, userIdToUse);
      setWatchlistItems(response.data || []);
    } catch (error) {
      console.error('Error loading watchlist items:', error);
      setWatchlistItems([]);
    }
  };

  const handleCreateWatchlist = async () => {
    if (!newWatchlistName.trim() || !userId) return;
    
    try {
      const response = await watchlistService.createWatchlist(
        {
          name: newWatchlistName,
          description: newWatchlistDescription
        },
        userId
      );
      
      const newWatchlist = response.data;
      setWatchlists(prev => [...prev, newWatchlist]);
      setNewWatchlistName('');
      setNewWatchlistDescription('');
      setShowCreateModal(false);
      
      Alert.alert('Success', 'Watchlist created successfully!');
    } catch (error) {
      console.error('Error creating watchlist:', error);
      Alert.alert('Error', 'Failed to create watchlist');
    }
  };

  const searchStocks = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    try {
      const response = await enhancedSearchService.searchStocks(query);
      setSearchResults(response.data.slice(0, 10));
    } catch (error) {
      console.error('Error searching stocks:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddStockToWatchlist = async (stock: StockSearchDto) => {
    if (!selectedWatchlist || !userId) return;
    
    try {
      await watchlistService.addStockToWatchlist(
        selectedWatchlist.id,
        parseInt(stock.symbol), // Assuming stock.symbol can be converted to stockId
        userId
      );
      
      setShowAddModal(false);
      setSearchQuery('');
      setSearchResults([]);
      
      // Refresh watchlist items
      await loadWatchlistItems(selectedWatchlist.id, userId);
      
      Alert.alert('Success', `${stock.symbol} added to watchlist!`);
    } catch (error) {
      console.error('Error adding stock to watchlist:', error);
      Alert.alert('Error', 'Failed to add stock to watchlist');
    }
  };

  const handleRemoveFromWatchlist = async (item: WatchlistItemDto) => {
    if (!selectedWatchlist || !userId) return;
    
    Alert.alert(
      'Remove Stock',
      `Remove ${item.symbol} from watchlist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await watchlistService.removeStockFromWatchlist(
                selectedWatchlist.id,
                item.id,
                userId
              );
              
              // Refresh watchlist items
              await loadWatchlistItems(selectedWatchlist.id, userId);
              
              Alert.alert('Success', 'Stock removed from watchlist');
            } catch (error) {
              console.error('Error removing stock from watchlist:', error);
              Alert.alert('Error', 'Failed to remove stock from watchlist');
            }
          }
        }
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (userId) {
      await loadWatchlists(userId);
    }
    setRefreshing(false);
  };

  const renderWatchlistItem = ({ item }: { item: WatchlistItemDto }) => (
    <TouchableOpacity 
      style={styles.stockItem}
      onLongPress={() => handleRemoveFromWatchlist(item)}
    >
      <View style={styles.stockInfo}>
        <Text style={styles.stockSymbol}>{item.symbol}</Text>
        <Text style={styles.stockName}>Added: {new Date(item.addedAt).toLocaleDateString()}</Text>
      </View>
      <View style={styles.stockPriceInfo}>
        <Text style={styles.stockPrice}>--</Text>
        <Text style={styles.stockChange}>--</Text>
      </View>
    </TouchableOpacity>
  );

  const renderSearchResult = ({ item }: { item: StockSearchDto }) => (
    <TouchableOpacity 
      style={styles.searchResultItem}
      onPress={() => handleAddStockToWatchlist(item)}
    >
      <View style={styles.stockInfo}>
        <Text style={styles.stockSymbol}>{item.symbol}</Text>
        <Text style={styles.stockName}>{item.name}</Text>
      </View>
      <View style={styles.stockPriceInfo}>
        <Text style={styles.stockPrice}>${item.price.toFixed(2)}</Text>
        <Text style={[
          styles.stockChange, 
          item.change >= 0 ? styles.positiveChange : styles.negativeChange
        ]}>
          {item.change >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.loadingText}>Loading watchlists...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Watchlists</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setShowAddModal(true)}
          >
            <Text style={styles.headerButtonText}>+ Add</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Text style={styles.headerButtonText}>New</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Watchlist Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.watchlistTabs}>
        {watchlists.map((watchlist) => (
          <TouchableOpacity
            key={watchlist.id}
            style={[
              styles.watchlistTab,
              selectedWatchlist?.id === watchlist.id && styles.selectedWatchlistTab
            ]}
            onPress={() => {
              setSelectedWatchlist(watchlist);
              if (userId) {
                loadWatchlistItems(watchlist.id, userId);
              }
            }}
          >
            <Text style={[
              styles.watchlistTabText,
              selectedWatchlist?.id === watchlist.id && styles.selectedWatchlistTabText
            ]}>
              {watchlist.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Watchlist Items */}
      <View style={styles.content}>
        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderText}>Symbol</Text>
          <Text style={styles.tableHeaderText}>Price</Text>
          <Text style={styles.tableHeaderText}>Change</Text>
        </View>
        
        <FlatList
          data={watchlistItems}
          renderItem={renderWatchlistItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No stocks in watchlist</Text>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => setShowAddModal(true)}
              >
                <Text style={styles.addButtonText}>+ Add Stock</Text>
              </TouchableOpacity>
            </View>
          }
        />
      </View>

      {/* Add Stock Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Stock</Text>
            <View style={{ width: 60 }} />
          </View>
          
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search stocks..."
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                searchStocks(text);
              }}
            />
          </View>
          
          {isSearching && (
            <View style={styles.searchingContainer}>
              <ActivityIndicator size="small" color="#1E3A8A" />
              <Text style={styles.searchingText}>Searching...</Text>
            </View>
          )}
          
          <FlatList
            data={searchResults}
            renderItem={renderSearchResult}
            keyExtractor={item => item.symbol}
            contentContainerStyle={styles.searchResultsList}
          />
        </View>
      </Modal>

      {/* Create Watchlist Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Watchlist</Text>
            <TouchableOpacity onPress={handleCreateWatchlist}>
              <Text style={styles.saveButton}>Create</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Watchlist name"
                value={newWatchlistName}
                onChangeText={setNewWatchlistName}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Description (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Description"
                value={newWatchlistDescription}
                onChangeText={setNewWatchlistDescription}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6C757D',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  headerButton: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  headerButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  watchlistTabs: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  watchlistTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  selectedWatchlistTab: {
    backgroundColor: '#1E3A8A',
  },
  watchlistTabText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  selectedWatchlistTabText: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tableHeaderText: {
    fontSize: 14,
    color: '#6C757D',
    fontWeight: '500',
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
  },
  stockItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  stockInfo: {
    flex: 1,
  },
  stockSymbol: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  stockName: {
    fontSize: 12,
    color: '#6C757D',
  },
  stockPriceInfo: {
    alignItems: 'flex-end',
    flex: 1,
  },
  stockPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  stockChange: {
    fontSize: 14,
    fontWeight: '500',
  },
  positiveChange: {
    color: '#10B981',
  },
  negativeChange: {
    color: '#EF4444',
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6C757D',
    marginBottom: 20,
  },
  addButton: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  cancelButton: {
    fontSize: 16,
    color: '#EF4444',
    fontWeight: '500',
  },
  saveButton: {
    fontSize: 16,
    color: '#1E3A8A',
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  searchInput: {
    height: 44,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  searchingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  searchingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#6C757D',
  },
  searchResultsList: {
    paddingHorizontal: 20,
  },
  searchResultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  formContainer: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    height: 44,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    height: 88,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
});
