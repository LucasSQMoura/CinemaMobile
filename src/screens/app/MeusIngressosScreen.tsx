import { useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTicketStore } from '../../store/ticketStore';
import { useAuthStore } from '../../store/authStore';

export default function MeusIngressosScreen() {
  const { ingressos, loadIngressos } = useTicketStore();
  const { logout } = useAuthStore();
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      loadIngressos();
    }, [loadIngressos])
  );

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🎟️ Meus Ingressos</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logout}>Sair</Text>
        </TouchableOpacity>
      </View>

      {ingressos.length === 0
        ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Nenhum ingresso comprado ainda</Text>
            <TouchableOpacity onPress={() => router.push('/(app)/filmes')}>
              <Text style={styles.emptyLink}>Ver filmes →</Text>
            </TouchableOpacity>
          </View>
        )
        : (
          <FlatList
            key={ingressos.length}
            data={[...ingressos].reverse()}
            keyExtractor={item => String(item.id)}
            renderItem={({ item }) => {
              // Acessamos os dados da sessão (ajuste conforme a estrutura do seu objeto retornado pela API)
              const sessao = (item as any).sessao;
              const titulo = sessao?.filme?.titulo || 'Filme não definido';
              const sala = sessao?.sala?.numero || sessao?.salaId || 'N/A';
              const data = sessao?.data ? new Date(sessao.data).toLocaleString('pt-BR') : 'Data não definida';

              return (
                <View style={styles.card}>
                  <Text style={styles.cardTitulo}>{titulo}</Text>
                  <Text style={styles.cardInfo}>📅 {data}</Text>
                  <Text style={styles.cardInfo}>🏠 Sala: {sala}</Text>
                  <Text style={styles.cardTipo}>{item.tipo}</Text>
                  <Text style={styles.cardValor}>R$ {Number(item.valorPago).toFixed(2)}</Text>
                  <Text style={styles.cardId}>Ingresso #{item.id}</Text>
                </View>
              );
            }}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )
      }
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a', padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  logout: { color: '#e50914', fontSize: 14, fontWeight: 'bold' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#888', fontSize: 16, marginBottom: 12 },
  emptyLink: { color: '#e50914', fontSize: 16, fontWeight: 'bold' },
  card: { backgroundColor: '#1e1e2e', borderRadius: 12, padding: 16, marginBottom: 12 },
  cardTitulo: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 6 },
  cardInfo: { fontSize: 14, color: '#aaa', marginBottom: 2 },
  cardTipo: { fontSize: 14, fontWeight: 'bold', color: '#e50914', marginTop: 6 },
  cardValor: { fontSize: 16, fontWeight: 'bold', color: '#4caf50', marginTop: 4 },
  cardId: { fontSize: 12, color: '#555', marginTop: 8 },
});