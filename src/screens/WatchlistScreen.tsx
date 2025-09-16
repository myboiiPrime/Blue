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
    if (!selectedWatchlist || !userId) return;
    
    setRefreshing(true);
    try {
      await loadWatchlistItems(selectedWatchlist.id, userId);
    } catch (error) {
      console.error('Error refreshing watchlist:', error);
    } finally {
      setRefreshing(false);
    }
  };
  
  const filteredData = watchlistItems.filter(item => 
    item.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const renderWatchlistItem = ({ item }: { item: WatchlistItemDto }) => (
    <TouchableOpacity 
      style={styles.stockItem}
      onPress={() => navigation.navigate('StockDetail', { symbol: item.symbol })}
    >
      <View style={styles.stockInfo}>
        <Text style={styles.stockSymbol}>{item.symbol}</Text>
        <Text style={styles.stockName}>{item.companyName || 'Stock'}</Text>
      </View>
      <View style={styles.stockPriceInfo}>
        <Text style={styles.stockPrice}>${item.currentPrice?.toFixed(2) || '0.00'}</Text>
        <Text 
          style={[styles.stockChange, (item.priceChange || 0) >= 0 ? styles.positiveChange : styles.negativeChange]}
        >
          {(item.priceChange || 0) >= 0 ? '+' : ''}${(item.priceChange || 0).toFixed(2)} ({((item.priceChangePercent || 0)).toFixed(2)}%)
        </Text>
        <TouchableOpacity 
          style={styles.removeButton}
          onPress={() => handleRemoveFromWatchlist(item)}
        >
          <Text style={styles.removeButtonText}>×</Text>
        </TouchableOpacity>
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
      {/* Watchlist Header */}
      <View style={styles.watchlistHeader}>
        <View style={styles.watchlistHeaderContent}>
          <Text style={styles.watchlistTitle}>
            {selectedWatchlist ? selectedWatchlist.name : 'My Watchlist'}
          </Text>
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => setShowAddModal(true)}
            >
              <Text style={styles.actionButtonText}>+ Add Stock</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => setShowCreateModal(true)}
            >
              <Text style={styles.actionButtonText}>+ New List</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Watchlist selector */}
        {watchlists.length > 1 && (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.watchlistSelector}
          >
            {watchlists.map((watchlist) => (
              <TouchableOpacity
                key={watchlist.id}
                style={[
                  styles.watchlistTab,
                  selectedWatchlist?.id === watchlist.id && styles.activeWatchlistTab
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
                  selectedWatchlist?.id === watchlist.id && styles.activeWatchlistTabText
                ]}>
                  {watchlist.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
      
      {/* Watchlist Items */}
      <View style={styles.watchlistContent}>
        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderText}>Symbol</Text>
          <Text style={styles.tableHeaderText}>Price +/- (%)</Text>
          <Text style={styles.tableHeaderText}>Actions</Text>
        </View>
        
        <FlatList
          data={filteredData}
          renderItem={renderWatchlistItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No stocks in watchlist</Text>
              <TouchableOpacity 
                style={styles.addSymbolButton}
                onPress={() => setShowAddModal(true)}
              >
                <Text style={styles.addSymbolText}>+ Add your first stock</Text>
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
            <Text style={styles.modalTitle}>Add Stock to Watchlist</Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text style={styles.closeButton}>×</Text>
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={styles.searchInput}
            placeholder="Search stocks..."
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text);
              searchStocks(text);
            }}
          />
          
          {isSearching && (
            <ActivityIndicator style={styles.searchLoader} size="small" />
          )}
          
          <FlatList
            data={searchResults}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.searchResultItem}
                onPress={() => handleAddStockToWatchlist(item)}
              >
                <Text style={styles.searchResultSymbol}>{item.symbol}</Text>
                <Text style={styles.searchResultName}>{item.companyName}</Text>
              </TouchableOpacity>
            )}
            style={styles.searchResults}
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
            <Text style={styles.modalTitle}>Create New Watchlist</Text>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Text style={styles.closeButton}>×</Text>
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={styles.input}
            placeholder="Watchlist name"
            value={newWatchlistName}
            onChangeText={setNewWatchlistName}
          />
          
          <TextInput
            style={[styles.input, styles.multilineInput]}
            placeholder="Description (optional)"
            value={newWatchlistDescription}
            onChangeText={setNewWatchlistDescription}
            multiline
            numberOfLines={3}
          />
          
          <TouchableOpacity
            style={[styles.createButton, !newWatchlistName.trim() && styles.disabledButton]}
            onPress={handleCreateWatchlist}
            disabled={!newWatchlistName.trim()}
          >
            <Text style={styles.createButtonText}>Create Watchlist</Text>
          </TouchableOpacity>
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
  // Common Colors
  positiveText: {
    color: '#28A745',
  },
  negativeText: {
    color: '#DC3545',
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8F9FA',
  },
  tableHeaderText: {
    fontSize: 14,
    color: '#6C757D',
    fontWeight: '500',
    flex: 1,
  },
  // Stock Item Styles (Updated)
  listContent: {
    paddingHorizontal: 16,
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
    color: '#FFA500', // Orange color for stock symbols
    marginBottom: 4,
  },
  stockName: {
    fontSize: 14,
    color: '#6C757D',
  },
  stockPriceInfo: {
    alignItems: 'flex-end',
    flex: 1,
  },
  stockPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFA500', // Orange color for price
    marginBottom: 4,
  },
  stockChange: {
    fontSize: 14,
    fontWeight: '500',
  },
  positiveChange: {
    color: '#28A745',
  },
  negativeChange: {
    color: '#DC3545',
  },
  // Loading and Empty States
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6C757D',
  },
  emptyContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  addSymbolButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  addSymbolText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  emptyText: {
    fontSize: 16,
    color: '#6C757D',
    marginBottom: 16,
  },
  removeButton: {
    padding: 8,
    marginLeft: 8,
  },
  removeButtonText: {
    fontSize: 20,
    color: '#DC3545',
    fontWeight: 'bold',
  },
  // Watchlist Header Styles
  watchlistHeader: {
    backgroundColor: '#FFFFFF',
    paddingTop: 50,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  watchlistHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  watchlistTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  watchlistSelector: {
    paddingHorizontal: 16,
    maxHeight: 50,
  },
  watchlistTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  activeWatchlistTab: {
    backgroundColor: '#007AFF',
  },
  watchlistTabText: {
    fontSize: 14,
    color: '#6C757D',
    fontWeight: '500',
  },
  activeWatchlistTabText: {
    color: '#FFFFFF',
  },
  watchlistContent: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginTop: 8,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: 50,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },
  closeButton: {
    fontSize: 24,
    color: '#DC3545',
    fontWeight: 'bold',
    padding: 8,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    margin: 16,
    fontSize: 16,
  },
  searchLoader: {
    marginVertical: 16,
  },
  searchResults: {
    flex: 1,
    paddingHorizontal: 16,
  },
  searchResultItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  searchResultSymbol: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 4,
  },
  searchResultName: {
    fontSize: 14,
    color: '#6C757D',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    fontSize: 16,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  createButton: {
    backgroundColor: '#007AFF',
    marginHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#C0C0C0',
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
