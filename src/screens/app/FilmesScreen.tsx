import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, ActivityIndicator
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import api from '../../services/api';
import { Filme } from '../../types';

export default function FilmesScreen() {
  console.log('TELA FILMES RENDERIZADA');

  const router = useRouter();
  const [filmes, setFilmes] = useState<Filme[]>([]);
  const [loading, setLoading] = useState(true);

  const carregarFilmes = async () => {
    try {
      console.log('Iniciando requisição...');
      const res = await api.get('/filme');
      
      console.log('Status:', res.status);
      console.log('Dados:', JSON.stringify(res.data, null, 2));

      setFilmes(res.data);
    } catch (err: any) {
      console.log('ERRO:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregarFilmes();
    }, [])
  );

  if (loading) return <ActivityIndicator style={styles.loader} size="large" color="#e50914" />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎬 Filmes em Cartaz</Text>
      <FlatList
        data={filmes}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push({ 
              pathname: '/(app)/sessoes', 
              params: { filmeId: item.id, titulo: item.titulo } 
            })}
          >
            <Text style={styles.cardTitle}>{item.titulo}</Text>
            <Text style={styles.cardSub}>
              {item.genero?.nome || 'Sem gênero'} • {item.duracao} min
            </Text>
            <Text style={styles.cardClass}>
              Classificação: {item.classificacaoEtaria}
            </Text>
            <Text style={styles.cardAction}>Ver sessões →</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a', padding: 16 },
  loader: { flex: 1, backgroundColor: '#0f0f1a' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 16, marginTop: 8 },
  card: {
    backgroundColor: '#1e1e2e', borderRadius: 12,
    padding: 16, marginBottom: 12
  },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  cardSub: { fontSize: 14, color: '#aaa', marginBottom: 4 },
  cardClass: { fontSize: 13, color: '#888' },
  cardAction: { fontSize: 14, color: '#e50914', marginTop: 8, fontWeight: 'bold' },
});