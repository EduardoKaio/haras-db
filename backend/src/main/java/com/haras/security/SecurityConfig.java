package com.haras.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> {})
                .csrf(csrf -> csrf.disable())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/ping", "/api/ping/**").permitAll()
                        // Cadastro (criar/editar/excluir) é exclusivo do gerente (RNF03: gerente cadastra todos)
                        .requestMatchers(HttpMethod.POST, "/api/pessoas/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.PUT, "/api/pessoas/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/pessoas/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.POST, "/api/medicos-veterinarios/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.PUT, "/api/medicos-veterinarios/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/medicos-veterinarios/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.POST, "/api/colaboradores/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/colaboradores/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.POST, "/api/contratos/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.PUT, "/api/contratos/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/contratos/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.POST, "/api/equinos/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.PUT, "/api/equinos/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/equinos/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.POST, "/api/proprietarios/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/proprietarios/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.POST, "/api/tratadores/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/tratadores/**").hasRole("GERENTE")
                        // Cadastro das especializações Treinador/Competidor é do gerente
                        .requestMatchers(HttpMethod.POST, "/api/treinadores/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/treinadores/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.POST, "/api/competidores/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/competidores/**").hasRole("GERENTE")
                        // Registrar limpeza é exclusivo do tratador
                        .requestMatchers(HttpMethod.POST, "/api/limpezas/**").hasRole("TRATADOR")
                        // Registrar atendimento veterinário (e seus tratamentos/medicamentos): veterinário ou gerente
                        .requestMatchers(HttpMethod.POST, "/api/atendimentos/**").hasAnyRole("GERENTE", "VETERINARIO")
                        .requestMatchers(HttpMethod.PUT, "/api/atendimentos/**").hasAnyRole("GERENTE", "VETERINARIO")
                        .requestMatchers(HttpMethod.DELETE, "/api/atendimentos/**").hasAnyRole("GERENTE", "VETERINARIO")
                        // Registrar treino: treinador (dono do domínio) ou gerente
                        .requestMatchers(HttpMethod.POST, "/api/treinos/**").hasAnyRole("GERENTE", "TREINADOR")
                        .requestMatchers(HttpMethod.PUT, "/api/treinos/**").hasAnyRole("GERENTE", "TREINADOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/treinos/**").hasAnyRole("GERENTE", "TREINADOR")
                        .requestMatchers(HttpMethod.POST, "/api/itens-estoque/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.PUT, "/api/itens-estoque/**").hasRole("GERENTE")
                        .requestMatchers(HttpMethod.DELETE, "/api/itens-estoque/**").hasRole("GERENTE")
                        // Módulo de competição: gerente ou competidor
                        .requestMatchers(HttpMethod.POST, "/api/competicoes/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.PUT, "/api/competicoes/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/competicoes/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.POST, "/api/categorias/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.PUT, "/api/categorias/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/categorias/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.POST, "/api/senhas/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.PUT, "/api/senhas/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/senhas/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.POST, "/api/resultados/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.PUT, "/api/resultados/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/resultados/**").hasAnyRole("GERENTE", "COMPETIDOR")
                        .anyRequest().authenticated())
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((req, res, e) -> escreverErro(res, 401, "Não autenticado"))
                        .accessDeniedHandler((req, res, e) -> escreverErro(res, 403, "Acesso negado")))
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }

    private static void escreverErro(jakarta.servlet.http.HttpServletResponse res, int status, String msg)
            throws java.io.IOException {
        res.setStatus(status);
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"message\":\"" + msg + "\"}");
    }
}
