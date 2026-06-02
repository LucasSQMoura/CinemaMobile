import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import api from '../../services/api';
import { useTicketStore } from '../../store/ticketStore';
import { LancheCombo } from '../../types';

const ASSENTOS = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2', 'C3', 'C4'];

export default function CompraScreen() {
  const router = useRouter();
  const { sessaoId, titulo, data, valor, sala } = useLocalSearchParams<{
    sessaoId: string; titulo: string; data: string; valor: string; sala: string;
  }>();

  const { saveIngresso } = useTicketStore();
  const [assentoSelecionado, setAssentoSelecionado] = useState<string | null>(null);
  const [tipoIngresso, setTipoIngresso] = useState<'INTEIRA' | 'MEIA'>('INTEIRA');
  const [combos, setCombos] = useState<LancheCombo[]>([]);
  const [comboSelecionado, setComboSelecionado] = useState<LancheCombo | null>(null);
  const [loading, setLoading] = useState(false);

  // useFocusEffect garante que a lista de lanches seja atualizada sempre que a tela ganha foco
  useFocusEffect(
    useCallback(() => {
      const fetchLanches = async () => {
        try {
          const res = await api.get('/lanches-combos');
          setCombos(res.data);
          
          // Se o combo selecionado foi deletado no admin, desmarca-o
          if (comboSelecionado) {
            const existe = res.data.find((c: LancheCombo) => c.id === comboSelecionado.id);
            if (!existe) setComboSelecionado(null);
          }
        } catch (error) {
          console.error('Erro ao carregar lanches', error);
        }
      };
      fetchLanches();
    }, [comboSelecionado])
  );

  const valorBase = Number(valor);
  const valorIngresso = tipoIngresso === 'MEIA' ? valorBase / 2 : valorBase;
  const totalPedido = valorIngresso + (comboSelecionado?.preco || 0);

  const handleComprar = async () => {
    if (!assentoSelecionado) {
      Alert.alert('Atenção', 'Selecione um assento');
      return;
    }

    setLoading(true);
    try {
      const resIngresso = await api.post('/ingressos', {
        sessaoId: Number(sessaoId),
        tipo: tipoIngresso,
        valorPago: valorIngresso,
      });

      const ingresso = resIngresso.data;

      if (comboSelecionado) {
        await api.post('/pedidos', {
          ingressosIds: [ingresso.id],
          combosIds: [comboSelecionado.id],
        });
      }

      await saveIngresso({ ...ingresso, assento: assentoSelecionado });

      router.replace({
        pathname: '/(app)/comprovante',
        params: {
          ingressoId: ingresso.id,
          titulo,
          data,
          sala,
          assento: assentoSelecionado,
          tipo: tipoIngresso,
          valorPago: valorIngresso,
          combo: comboSelecionado?.nome || '',
          total: totalPedido,
        }
      });
    } catch (error: any) {
      const mensagemErro = error.response?.data?.message || 'Erro ao processar compra';
      Alert.alert('Erro na Compra', typeof mensagemErro === 'string' ? mensagemErro : JSON.stringify(mensagemErro));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🎬 {titulo}</Text>
      <Text style={styles.info}>📅 {new Date(data).toLocaleString('pt-BR')}</Text>
      <Text style={styles.info}>🏠 Sala {sala}</Text>

      <Text style={styles.sectionTitle}>Tipo de Ingresso</Text>
      <View style={styles.row}>
        {(['INTEIRA', 'MEIA'] as const).map(tipo => (
          <TouchableOpacity
            key={tipo}
            style={[styles.tipoBtn, tipoIngresso === tipo && styles.tipoBtnActive]}
            onPress={() => setTipoIngresso(tipo)}
          >
            <Text style={[styles.tipoBtnText, tipoIngresso === tipo && styles.tipoBtnTextActive]}>
              {tipo === 'INTEIRA' ? `Inteira R$ ${valorBase.toFixed(2)}` : `Meia R$ ${(valorBase / 2).toFixed(2)}`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Escolha o Assento</Text>
      <View style={styles.assentosGrid}>
        {ASSENTOS.map(a => (
          <TouchableOpacity
            key={a}
            style={[styles.assento, assentoSelecionado === a && styles.assentoSelecionado]}
            onPress={() => setAssentoSelecionado(a)}
          >
            <Text style={[styles.assentoText, assentoSelecionado === a && styles.assentoTextSelecionado]}>
              {a}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Combo de Lanches (opcional)</Text>
      <TouchableOpacity
        style={[styles.comboItem, !comboSelecionado && styles.comboItemActive]}
        onPress={() => setComboSelecionado(null)}
      >
        <Text style={styles.comboText}>Sem combo</Text>
      </TouchableOpacity>
      {combos.map(combo => (
        <TouchableOpacity
          key={combo.id}
          style={[styles.comboItem, comboSelecionado?.id === combo.id && styles.comboItemActive]}
          onPress={() => setComboSelecionado(combo)}
        >
          <Text style={styles.comboText}>{combo.nome}</Text>
          <Text style={styles.comboPreco}>R$ {Number(combo.preco).toFixed(2)}</Text>
          <Text style={styles.comboDesc}>{combo.descricao}</Text>
        </TouchableOpacity>
      ))}

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Total:</Text>
        <Text style={styles.totalValor}>R$ {totalPedido.toFixed(2)}</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleComprar} disabled={loading}>
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>💳 Confirmar Compra</Text>
        }
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a', padding: 16 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginTop: 8, marginBottom: 4 },
  info: { fontSize: 14, color: '#aaa', marginBottom: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginTop: 24, marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12 },
  tipoBtn: { flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#444', alignItems: 'center' },
  tipoBtnActive: { backgroundColor: '#e50914', borderColor: '#e50914' },
  tipoBtnText: { color: '#aaa', fontWeight: 'bold' },
  tipoBtnTextActive: { color: '#fff' },
  assentosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  assento: { width: 52, height: 52, borderRadius: 8, backgroundColor: '#1e1e2e', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#333' },
  assentoSelecionado: { backgroundColor: '#e50914', borderColor: '#e50914' },
  assentoText: { color: '#aaa', fontWeight: 'bold' },
  assentoTextSelecionado: { color: '#fff' },
  comboItem: { backgroundColor: '#1e1e2e', borderRadius: 8, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#333' },
  comboItemActive: { borderColor: '#e50914' },
  comboText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  comboPreco: { color: '#4caf50', fontSize: 14 },
  comboDesc: { color: '#888', fontSize: 13 },
  totalBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 8, backgroundColor: '#1e1e2e', padding: 16, borderRadius: 8 },
  totalLabel: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  totalValor: { color: '#4caf50', fontSize: 24, fontWeight: 'bold' },
  button: { backgroundColor: '#e50914', borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 8, marginBottom: 40 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});