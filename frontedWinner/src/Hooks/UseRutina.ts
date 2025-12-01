import { useEffect, useState } from "react";

import { RutinaCompleta } from "../types/index";
import { useAuth } from "../Context/AuthContext";

export function useRutina() {
    const { token, logout } = useAuth();
    const [rutina, setRutina] = useState<RutinaCompleta[]>([]);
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

    // OBTENER lista de rutina (GET)
    const fetchRutinas = async () => {


        if (!token) {
            logout();
            throw new Error("No autorizado - sesión expirada");
        }
        setLoading(true);
        setError(null);
        fetch("http://localhost:8080/backendWinner/rutina", withAuthHeaders())
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al cargar rutinas");
                return res.json();
            })
            .then(data => setRutina(data ?? []))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };


    useEffect(() => {
        fetchRutinas();
    }, []);


    // AGREGAR un nuevo socio (POST)
    const agregarRutina = async (nuevaRutina: RutinaCompleta) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/rutina", withAuthHeaders({
                method: "POST",
                body: JSON.stringify(nuevaRutina)
            }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al agregar rutina");
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
        } finally {
            setLoading(false);
        }
    };


    // ELIMINAR rutina (DELETE)
    const deleteRutina = (idDetalle: number) => {
        setLoading(true);
        setError(null);

        fetch(`http://localhost:8080/backendWinner/rutina/${idDetalle}`, withAuthHeaders({
            method: "DELETE",
        }))
            .then(res => {
                handleUnauthorized(res);
                if (!res.ok) throw new Error("Error al eliminar rutina");
                return;
            })
            .then(() => {
                setRutina(prev => prev.filter(r => r.idDetalle !== idDetalle));
            })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };


    // ACTUALIZAR rutina (PUT)
    const actualizarRutina = async (datosActualizados: RutinaCompleta) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/backendWinner/rutina", withAuthHeaders({
                method: "PUT",
                body: JSON.stringify(datosActualizados)
            }));
            handleUnauthorized(response);
            if (!response.ok) throw new Error("Error al actualizar rutina");
            //const data = await response.json();
            //await fetchRutinas(); // Refresca la lista

            //return data;
            return await response.json();
        } catch (e: any) {
            setError(e.message || "Error desconocido");
            return { actualizado: false, mensaje: e.message || "Error desconocido" };
        } finally {
            setLoading(false);
        }
    };

    return { rutina, loading, error, agregarRutina, fetchRutinas, deleteRutina, actualizarRutina };
}
