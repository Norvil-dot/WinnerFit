import { useEffect, useState } from "react";
import { Entrenador } from "../types"; // Usa tu tipo combinado, ver abajo
import { useAuth } from "../Context/AuthContext";

export function useEntrenador() {
    const { token, logout } = useAuth();
    const [entrenador, setSocios] = useState<Entrenador[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);



    const withAuthHeaders = (options: RequestInit = {}): RequestInit => {
        return {
            ...options, // Mantiene los headers originales
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        };
    };

    const handleUnauthorized = (res: Response) => {
        if (res.status === 401) {
            logout();
            throw new Error("No autorizado - sesión expirada");
        }
    };

    // OBTENER lista de socios (GET)
    const fetchEntrenadores = async () => {

        if (!token) {
            logout();
            throw new Error("No autorizado - sesión expirada");
        }
        setLoading(true);
        setError(null);
        fetch("http://localhost:8080/backendWinner/entrenador", withAuthHeaders())
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al cargar entrenadores");
                return res.json();
            })
            .then(data => setSocios(data ?? []))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchEntrenadores();
    }, []);

    // ELIMINAR entrenador (DELETE)
    const deleteEntrenador = (idEntrenador: number) => {
        setLoading(true);
        setError(null);

        fetch(`http://localhost:8080/backendWinner/entrenador/${idEntrenador}`, withAuthHeaders({
            method: "DELETE",
        }))
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al eliminar entrenador");
                return;
            })
            .then(() => {
                setSocios(prev => prev.filter(s => s.idEntrenador !== idEntrenador));
            })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };

    // AGREGAR un nuevo socio (POST)
    const agregarEntrenador = async (newEntrenador: Entrenador) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/entrenador", withAuthHeaders({
                method: "POST",
                body: JSON.stringify(newEntrenador)
            }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al agregar entrenador");
            //await fetchSocios(); // Refresca la lista
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
        } finally {
            setLoading(false);
        }
    };

    // ACTUALIZAR entrenador (PUT)
    const actualizarEntrenador = async (datosActualizados: Partial<Entrenador>) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/entrenador", withAuthHeaders({
                method: "PUT",
                body: JSON.stringify(datosActualizados)
            }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al actualizar entrenador");

            //const data = await response.json();
            //await fetchSocios(); // Refresca la lista

            //return data;
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
            return { actualizado: false, mensaje: e.message || "Error desconocido" };
        } finally {
            setLoading(false);
        }
    };



    // Eliminar SOLO el usuario (credenciales) del entrenador, NO elimina al entrenador
    const deleteEntrenadorUser = (idEntrenador: number) => {
        setLoading(true);
        setError(null);

        fetch(`http://localhost:8080/backendWinner/userEntrenador/${idEntrenador}`, withAuthHeaders({
            method: "DELETE",
        }))
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al eliminar usuario del entrenador");
                return;
            })
            .then(() => {
                // Solo actualiza el entrenador para remover su usuario, NO lo elimina
                setSocios(prev => prev.map(entrenador =>
                    entrenador.idEntrenador === idEntrenador
                        ? { ...entrenador, user: undefined } // Remueve solo las credenciales
                        : entrenador
                ));
            })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };




    return { entrenador, loading, error, fetchEntrenadores, deleteEntrenador, agregarEntrenador, deleteEntrenadorUser, actualizarEntrenador };
}
