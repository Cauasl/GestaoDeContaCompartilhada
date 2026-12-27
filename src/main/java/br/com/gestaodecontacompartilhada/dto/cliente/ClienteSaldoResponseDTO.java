package br.com.gestaodecontacompartilhada.dto.cliente;

import java.math.BigDecimal;

public record ClienteSaldoResponseDTO(Integer idCliente, BigDecimal saldo) {
}
