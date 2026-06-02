import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function ComprovanteScreen() {
  const router = useRouter();
  const { ingressoId, titulo, data, sala, assento, tipo, valorPago, combo, total } =
    useLocalSearchParams<{
      ingressoId: string; titulo: string; data: string; sala: string;
      assento: string; tipo: string; valorPago: string; combo: string; total: string;
    }>();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.checkmark}>✅</Text>
      <Text style={styles.title}>Compra Confirmada!</Text>

      <View style={styles.ticket}>
        <Text style={styles.ticketTitle}>🎟️ INGRESSO</Text>
        <View style={styles.divider} />

        <Row label="Filme" value={titulo} />
        <Row label="Data/Hora" value={new Date(data).toLocaleString('pt-BR')} />
        <Row label="Sala" value={`Sala ${sala}`} />
        <Row label="Assento" value={assento} />
        <Row label="Tipo" value={tipo} />
        <Row label="Ingresso" value={`R$ ${Number(valorPago).toFixed(2)}`} />

        {combo ? (
          <>
            <View style={styles.divider} />
            <Row label="Combo" value={combo} />
          </>
        ) : null}

        <View style={styles.divider} />
        <Row label="TOTAL PAGO" value={`R$ ${Number(total).toFixed(2)}`} bold />

        <View style={styles.divider} />
        <Text style={styles.ticketId}>Nº {ingressoId}</Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.replace('/(app)/filmes')}
      >
        <Text style={styles.buttonText}>Voltar aos Filmes</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.buttonOutline}
        onPress={() => router.push('/(app)/meus-ingressos')}
      >
        <Text style={styles.buttonOutlineText}>Ver Meus Ingressos</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, bold && styles.rowValueBold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  content: { padding: 24, alignItems: 'center' },
  checkmark: { fontSize: 64, marginBottom: 8 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 24 },
  ticket: {
    backgroundColor: '#1e1e2e', borderRadius: 16,
    padding: 20, width: '100%', marginBottom: 24
  },
  ticketTitle: { fontSize: 20, fontWeight: 'bold', color: '#e50914', textAlign: 'center', marginBottom: 12 },
  divider: { height: 1, backgroundColor: '#333', marginVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  rowLabel: { color: '#aaa', fontSize: 14 },
  rowValue: { color: '#fff', fontSize: 14, fontWeight: '500' },
  rowValueBold: { color: '#4caf50', fontSize: 16, fontWeight: 'bold' },
  ticketId: { color: '#555', fontSize: 12, textAlign: 'center' },
  button: {
    backgroundColor: '#e50914', borderRadius: 8,
    padding: 16, alignItems: 'center', width: '100%', marginBottom: 12
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  buttonOutline: {
    borderWidth: 1, borderColor: '#e50914', borderRadius: 8,
    padding: 16, alignItems: 'center', width: '100%'
  },
  buttonOutlineText: { color: '#e50914', fontWeight: 'bold', fontSize: 16 },
});