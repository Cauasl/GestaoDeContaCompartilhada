package br.com.gestaodecontacompartilhada.dto.cliente;

import java.math.BigDecimal;

public record ClienteResponseDTO(Integer idCliente, BigDecimal saldo) {
}
