package br.com.gestaodecontacompartilhada.database.repositorio;

import br.com.gestaodecontacompartilhada.database.modelo.TransacaoModelo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface IRepositorioTransacao extends JpaRepository<TransacaoModelo, Integer> {

    List<TransacaoModelo> findByClienteId(Integer id);

    @Query("SELECT t FROM TransacaoModelo t WHERE t.cliente.id = :id AND t.dataCriacao >= :dataInicial AND t.dataCriacao < :dataFinal")
    List<TransacaoModelo> listarTransacoesClientePorData(Integer id, LocalDateTime dataInicial, LocalDateTime dataFinal);

    @Query("SELECT COALESCE(SUM(t.valor), 0) FROM TransacaoModelo t WHERE t.cliente.id = :idCliente")
    BigDecimal pegarSaldoCliente(@Param("idCliente") Integer idCliente);

    @Query("SELECT COALESCE(SUM(valor), 0) FROM TransacaoModelo")
    BigDecimal pegarSaldoConta();
}
