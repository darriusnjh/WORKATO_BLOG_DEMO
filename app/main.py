import json
import os

TASKS_FILE = 'tasks.json'

def load_tasks():
    """Load tasks from JSON file."""
    if os.path.exists(TASKS_FILE):
        with open(TASKS_FILE, 'r') as f:
            return json.load(f)
    return []

def save_tasks(tasks):
    """Save tasks to JSON file."""
    with open(TASKS_FILE, 'w') as f:
        json.dump(tasks, f, indent=2)

def create_task(description):
    """Create a new task."""
    tasks = load_tasks()
    task_id = len(tasks) + 1
    task = {'id': task_id, 'description': description}
    tasks.append(task)
    save_tasks(tasks)
    print(f"Task created: {task_id}. {description}")

def delete_task(task_id):
    """Delete a task by ID."""
    tasks = load_tasks()
    tasks = [task for task in tasks if task['id'] != task_id]
    save_tasks(tasks)
    print(f"Task {task_id} deleted.")

def edit_task(task_id, new_description):
    """Edit a task's description."""
    tasks = load_tasks()
    for task in tasks:
        if task['id'] == task_id:
            task['description'] = new_description
            save_tasks(tasks)
            print(f"Task {task_id} updated.")
            return
    print(f"Task {task_id} not found.")

def list_tasks():
    """Display all tasks."""
    tasks = load_tasks()
    if not tasks:
        print("No tasks found.")
        return
    print("\nYour Tasks:")
    for task in tasks:
        print(f"{task['id']}. {task['description']}")
    print()

def main():
    """Main application loop."""
    while True:
        print("\n=== To-Do List ===")
        print("1. List tasks")
        print("2. Create task")
        print("3. Edit task")
        print("4. Delete task")
        print("5. Exit")
        
        choice = input("\nEnter choice: ").strip()
        
        if choice == '1':
            list_tasks()
        elif choice == '2':
            description = input("Enter task description: ").strip()
            if description:
                create_task(description)
        elif choice == '3':
            list_tasks()
            try:
                task_id = int(input("Enter task ID to edit: ").strip())
                new_description = input("Enter new description: ").strip()
                if new_description:
                    edit_task(task_id, new_description)
            except ValueError:
                print("Invalid task ID.")
        elif choice == '4':
            list_tasks()
            try:
                task_id = int(input("Enter task ID to delete: ").strip())
                delete_task(task_id)
            except ValueError:
                print("Invalid task ID.")
        elif choice == '5':
            print("Goodbye!")
            break
        else:
            print("Invalid choice.")

if __name__ == '__main__':
    main()

