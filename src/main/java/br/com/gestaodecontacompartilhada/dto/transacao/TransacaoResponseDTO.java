package br.com.gestaodecontacompartilhada.dto.transacao;

import br.com.gestaodecontacompartilhada.database.modelo.TransacaoModelo;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public record TransacaoResponseDTO(Integer id, Integer idCliente, BigDecimal valor, String descricao,
                                   java.time.LocalDateTime dataCriacao) {
    public static TransacaoResponseDTO modelParaDTO(TransacaoModelo transacao) {
        return new TransacaoResponseDTO(
                transacao.getId(),
                transacao.getCliente().getId(),
                transacao.getValor(),
                transacao.getDescricao(),
                transacao.getDataCriacao());
    }

    public static List<TransacaoResponseDTO> modelParaDTO(List<TransacaoModelo> transacoes) {
        List<TransacaoResponseDTO> transacoesDTO = new ArrayList<>();
        for (TransacaoModelo transacaoModelo : transacoes) {
            transacoesDTO.add(TransacaoResponseDTO.modelParaDTO(transacaoModelo));
        }
        return transacoesDTO;
    }
}
