package br.com.gestaodecontacompartilhada.dto.transacao;

import br.com.gestaodecontacompartilhada.database.modelo.TransacaoModelo;

import java.math.BigDecimal;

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
}
