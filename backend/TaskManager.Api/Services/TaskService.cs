using System.Text.Json;
using System.Text.Json.Serialization;
using TaskManager.Api.Models;

namespace TaskManager.Api.Services;

public class TaskService
{
    private readonly string _filePath = "tasks.json";
    private List<TaskItem> _tasks = new();
    private int _nextId = 1;

    public TaskService()
    {
        LoadTasks();
    }

    public async Task<IEnumerable<TaskItem>> GetAllTasksAsync()
    {
        return _tasks;
    }

    public async Task<TaskItem?> GetTaskByIdAsync(int id)
    {
        return _tasks.FirstOrDefault(t => t.Id == id);
    }

    public async Task<TaskItem> CreateTaskAsync(TaskItem task)
    {
        task.Id = _nextId++;
        task.CreatedAt = DateTime.UtcNow;
        _tasks.Add(task);
        await SaveTasks();
        Console.WriteLine($"Task created with ID: {task.Id}, Title: {task.Title}");
        return task;
    }

    public async Task<bool> UpdateTaskAsync(int id, TaskItem task)
    {
        var existingTask = _tasks.FirstOrDefault(t => t.Id == id);
        if (existingTask == null) return false;

        existingTask.Title = task.Title;
        existingTask.Description = task.Description;
        existingTask.Priority = task.Priority;
        existingTask.DueDate = task.DueDate;
        existingTask.IsCompleted = task.IsCompleted;
        
        await SaveTasks();
        return true;
    }

    public async Task<bool> DeleteTaskAsync(int id)
    {
        var task = _tasks.FirstOrDefault(t => t.Id == id);
        if (task == null) return false;

        _tasks.Remove(task);
        await SaveTasks();
        return true;
    }

    private void LoadTasks()
    {
        if (File.Exists(_filePath))
        {
            var json = File.ReadAllText(_filePath);
            if (!string.IsNullOrWhiteSpace(json))
            {
                var options = new JsonSerializerOptions 
                { 
                    PropertyNamingPolicy = JsonNamingPolicy.CamelCase
                };
                var tasks = JsonSerializer.Deserialize<List<TaskItem>>(json, options);
                if (tasks != null)
                {
                    _tasks = tasks;
                    _nextId = _tasks.Any() ? _tasks.Max(t => t.Id) + 1 : 1;
                }
            }
        }
        else
        {
            _tasks = new List<TaskItem>();
            _nextId = 1;
        }
    }

    private async Task SaveTasks()
    {
        try
        {
            var options = new JsonSerializerOptions 
            { 
                WriteIndented = true,
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            };
            var json = JsonSerializer.Serialize(_tasks, options);
            await File.WriteAllTextAsync(_filePath, json);
            Console.WriteLine($"Tasks saved to {_filePath}. Total tasks: {_tasks.Count}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error saving tasks: {ex.Message}");
            throw;
        }
    }
}