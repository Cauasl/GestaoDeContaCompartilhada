package br.com.gestaodecontacompartilhada.dto.transacao;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record TransacaoRequestDTO(@NotNull @Positive Integer idCliente, @NotNull BigDecimal valor, String descricao) {
}
