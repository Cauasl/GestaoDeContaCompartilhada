package br.com.gestaodecontacompartilhada.dto.transacao;

import br.com.gestaodecontacompartilhada.database.modelo.TransacaoModelo;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record TransacaoResponseDTO(Integer id, @NotNull @Positive Integer idCliente, @NotNull BigDecimal valor, String descricao,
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
