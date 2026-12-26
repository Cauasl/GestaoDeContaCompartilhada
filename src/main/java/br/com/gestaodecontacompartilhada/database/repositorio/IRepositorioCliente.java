package br.com.gestaodecontacompartilhada.database.repositorio;

import br.com.gestaodecontacompartilhada.database.modelo.ClienteModelo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IRepositorioCliente extends JpaRepository<ClienteModelo, Integer> {
}
