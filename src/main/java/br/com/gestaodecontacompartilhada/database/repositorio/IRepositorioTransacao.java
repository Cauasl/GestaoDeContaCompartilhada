package br.com.gestaodecontacompartilhada.database.repositorio;

import br.com.gestaodecontacompartilhada.database.modelo.TransacaoModelo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IRepositorioTransacao extends JpaRepository<TransacaoModelo, Integer> {

    List<TransacaoModelo> findByClienteId(Integer id);
}
