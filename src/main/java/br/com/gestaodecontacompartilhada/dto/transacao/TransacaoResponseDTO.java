package br.com.gestaodecontacompartilhada.dto.transacao;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record TransacaoResponseDTO(Integer id, @NotNull @Positive Integer idCliente, @NotNull BigDecimal valor, String descricao,
                                   java.time.LocalDateTime dataCriacao) {
}
