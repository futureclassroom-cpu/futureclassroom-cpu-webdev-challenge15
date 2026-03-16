// Initialize page
let tasks = [];
const today = new Date().toISOString().split('T')[0];

document.getElementById('headerDate').textContent = new Date().toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric', year:'numeric'});
document.getElementById('taskDeadline').min = today;

// Get radio button value
function getRadioValue(radioName) {
    const element = document.querySelector('input[name="' + radioName + '"]:checked');
    if (element) {
        return element.value;
    }
    return '';
}

// Show error highlight on input
function showError(elementId) {
    const element = document.getElementById(elementId);
    element.style.borderColor = 'var(--blush)';
    element.style.boxShadow = '0 0 0 3px rgba(201,145,138,.18)';
    
    setTimeout(function() {
        element.style.borderColor = '';
        element.style.boxShadow = '';
    }, 1500);
}

// Add new task
function addTask() {
    const taskName = document.getElementById('taskName').value.trim();
    const taskDeadline = document.getElementById('taskDeadline').value;
    
    // Check if required fields have value
    if (taskName === '') {
        showError('taskName');
    }
    if (taskDeadline === '') {
        showError('taskDeadline');
    }
    
    // Stop if fields are empty
    if (taskName === '' || taskDeadline === '') {
        return;
    }
    
    // Get form values
    let taskHours = document.getElementById('taskHours').value;
    if (taskHours === '') {
        taskHours = '?';
    }
    
    let taskType = document.getElementById('taskType').value;
    if (taskType === '') {
        taskType = 'Other';
    }
    
    const taskSubject = document.getElementById('taskSubject').value.trim();
    const taskDifficulty = getRadioValue('diff');
    const taskWorkType = getRadioValue('ptype');
    const taskWeight = getRadioValue('weight');
    const taskNotes = document.getElementById('taskNotes').value.trim();
    
    // Create task object
    const newTask = {
        id: Date.now(),
        name: taskName,
        deadline: taskDeadline,
        hours: taskHours,
        type: taskType,
        subject: taskSubject,
        difficulty: taskDifficulty,
        workType: taskWorkType,
        weight: taskWeight,
        notes: taskNotes
    };
    
    // Add task to list
    tasks.push(newTask);
    
    // Update display
    renderList();
    resetForm();
}

// Clear form to empty state
function resetForm() {
    // Clear text inputs
    document.getElementById('taskName').value = '';
    document.getElementById('taskHours').value = '';
    document.getElementById('taskSubject').value = '';
    document.getElementById('taskNotes').value = '';
    document.getElementById('taskDeadline').value = '';
    document.getElementById('taskType').value = '';
    
    // Reset radio buttons to defaults
    document.querySelector('input[name="diff"][value="Medium"]').checked = true;
    document.querySelector('input[name="ptype"][value="Individual"]').checked = true;
    document.querySelector('input[name="weight"][value="Medium"]').checked = true;
}

// Remove task by ID
function removeTask(taskId) {
    // Create new array without the deleted task
    const newTasks = [];
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id !== taskId) {
            newTasks.push(tasks[i]);
        }
    }
    tasks = newTasks;
    renderList();
}

// Calculate days until deadline
function daysLeft(deadline) {
    const today = new Date();
    const dueDate = new Date(deadline);
    const difference = dueDate - today;
    const millisecondsInDay = 86400000;
    const days = Math.ceil(difference / millisecondsInDay);
    return days;
}

// Show task list
function renderList() {
    const taskCount = tasks.length;
    
    // Update task count text
    let countText = taskCount + ' task';
    if (taskCount !== 1) {
        countText = taskCount + ' tasks';
    }
    document.getElementById('taskCount').textContent = countText;
    
    // Enable/disable analyze button
    if (taskCount === 0) {
        document.getElementById('analyzeBtn').disabled = true;
    } else {
        document.getElementById('analyzeBtn').disabled = false;
    }
    
    // Show empty state if no tasks
    if (taskCount === 0) {
        const emptyMessage = '<div class="empty-st"><div class="empty-icon">🗒️</div>No tasks yet.<br>Fill out the form above and click <strong style="color:var(--text)">"Add to List"</strong></div>';
        document.getElementById('taskList').innerHTML = emptyMessage;
        return;
    }
    
    // Build HTML for each task
    let listHTML = '';
    for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];
        const taskNumber = i + 1;
        const daysRemaining = daysLeft(task.deadline);
        
        // Determine deadline style
        let deadlineClass = 'deadline';
        let deadlineText = '';
        if (daysRemaining < 0) {
            deadlineClass = 'overdue';
            deadlineText = 'Overdue ' + Math.abs(daysRemaining) + 'd';
        } else if (daysRemaining === 0) {
            deadlineClass = 'deadline';
            deadlineText = 'Due today!';
        } else {
            deadlineClass = 'deadline';
            deadlineText = daysRemaining + 'd left';
        }
        
        // Determine difficulty style
        let difficultyClass = 'medium';
        if (task.difficulty === 'Easy') {
            difficultyClass = 'easy';
        } else if (task.difficulty === 'Hard') {
            difficultyClass = 'hard';
        }
        
        // Determine work type icon and style
        let workTypeClass = 'solo';
        let workTypeIcon = '👤';
        if (task.workType === 'Group') {
            workTypeClass = 'group';
            workTypeIcon = '👥';
        }
        
        // Build subject chip if exists
        let subjectChip = '';
        if (task.subject !== '') {
            subjectChip = '<span class="chip chip-subject">' + task.subject + '</span>';
        }
        
        // Build task card HTML
        const taskCard = '<div class="task-card">' +
            '<span class="task-idx">' + taskNumber + '.</span>' +
            '<div class="task-body">' +
            '<div class="task-name-text" title="' + task.name + '">' + task.name + '</div>' +
            '<div class="task-chips">' +
            '<span class="chip chip-' + deadlineClass + '"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" style="flex-shrink:0"><circle cx="5" cy="5" r="4"/><polyline points="5,2.5 5,5 6.5,6.5"/></svg> ' + deadlineText + '</span>' +
            '<span class="chip chip-type">' + task.type + '</span>' +
            '<span class="chip chip-' + workTypeClass + '">' + workTypeIcon + ' ' + task.workType + '</span>' +
            '<span class="chip chip-' + difficultyClass + '">' + task.difficulty + '</span>' +
            subjectChip +
            '</div>' +
            '</div>' +
            '<button class="task-del" onclick="removeTask(' + task.id + ')"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="2" y1="2" x2="10" y2="10"/><line x1="10" y1="2" x2="2" y2="10"/></svg></button>' +
            '</div>';
        
        listHTML = listHTML + taskCard;
    }
    
    document.getElementById('taskList').innerHTML = listHTML;
}

// Analyze tasks with AI
async function analyzeTask() {
    // Check if there are tasks
    if (tasks.length === 0) {
        return;
    }
    
    // Show loading state
    document.getElementById('placeholder').style.display = 'none';
    document.getElementById('loadingWrap').classList.add('show');
    document.getElementById('analyzeBtn').disabled = true;

    try {
        // Build task data string
        let taskData = '';
        for (let i = 0; i < tasks.length; i++) {
            const task = tasks[i];
            const index = i + 1;
            const daysRemaining = daysLeft(task.deadline);
            
            let deadlineStatus = '';
            if (daysRemaining < 0) {
                const overdueBy = Math.abs(daysRemaining);
                deadlineStatus = 'OVERDUE by ' + overdueBy + ' days';
            } else {
                deadlineStatus = daysRemaining + ' days from today';
            }
            
            const subject = task.subject === '' ? 'not specified' : task.subject;
            const notes = task.notes === '' ? 'none' : task.notes;
            
            taskData = taskData + 'Task ' + index + ':\n';
            taskData = taskData + '  - Name: ' + task.name + '\n';
            taskData = taskData + '  - Subject: ' + subject + '\n';
            taskData = taskData + '  - Type: ' + task.type + '\n';
            taskData = taskData + '  - Deadline: ' + task.deadline + ' (' + deadlineStatus + ')\n';
            taskData = taskData + '  - Estimated time: ' + task.hours + ' hours\n';
            taskData = taskData + '  - Difficulty: ' + task.difficulty + '\n';
            taskData = taskData + '  - Work type: ' + task.workType + '\n';
            taskData = taskData + '  - Grade weight: ' + task.weight + '\n';
            taskData = taskData + '  - Notes: ' + notes + '\n\n';
        }
        
        // Create analysis prompt
        const prompt = 'You are a study planner. Prioritize these tasks for the student.\n\nToday: ' + today + '\n\nTasks:\n' + taskData + '\n\nAnalyze and rank by: deadline, time needed, difficulty, weight, importance. Respond ONLY with valid JSON:\n{\n  "summary": "Brief strategy for this week",\n  "priorities": [\n    {"rank": 1, "taskName": "exact name", "urgencyScore": 90, "urgencyLevel": "Critical", "reason": "Why this rank", "tip": "How to start"}\n  ]\n}\nurgencyLevel: "Critical"|"High"|"Medium"|"Low". Include ALL tasks ordered by priority.';

        // Send to API
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyDfFHbUlrOZh2701gMD7WftF6V7cb6lpMo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.7, maxOutputTokens: 4000 }
            })
        });
        
        // Check if response is OK
        if (response.ok === false) {
            const errorData = await response.json();
            const errorMessage = errorData.error?.message || 'API error';
            throw new Error(errorMessage);
        }
        
        // Get response data
        const data = await response.json();
        let rawResponse = '';
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
            rawResponse = data.candidates[0].content.parts[0].text;
        }
        
        if (rawResponse === '') {
            throw new Error('Empty response');
        }
        
        // Clean JSON - remove markdown and extract JSON object
        let cleanedJSON = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
        
        // Try to extract JSON if there's extra text
        let jsonMatch = cleanedJSON.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            cleanedJSON = jsonMatch[0];
        }
        
        // Handle incomplete JSON by finding the last complete closing bracket
        if (!cleanedJSON.endsWith('}')) {
            const lastBracketIndex = cleanedJSON.lastIndexOf('}');
            if (lastBracketIndex > 0) {
                cleanedJSON = cleanedJSON.substring(0, lastBracketIndex + 1);
            }
        }
        
        let result;
        try {
            result = JSON.parse(cleanedJSON);
        } catch (parseError) {
            throw new Error('Response was truncated. Try again with fewer tasks or check your API quota.');
        }
        
        // Show results
        renderResult(result);
    } catch (error) {
        // Show error message
        document.getElementById('loadingWrap').classList.remove('show');
        document.getElementById('placeholder').style.display = 'flex';
        
        const errorMessage = error.message === '' ? 'Unknown error' : error.message;
        const errorHTML = '<div class="r-glyph">🌧️</div><div class="r-title">Something went wrong</div><div class="r-sub">' + errorMessage + '</div>';
        document.getElementById('placeholder').innerHTML = errorHTML;
        console.error(error);
    }
    
    // Re-enable button
    document.getElementById('analyzeBtn').disabled = false;
}

// Convert urgency level to CSS class
function getUrgencyClass(urgencyLevel) {
    if (urgencyLevel === 'Critical') {
        return 'critical';
    } else if (urgencyLevel === 'High') {
        return 'high';
    } else if (urgencyLevel === 'Medium') {
        return 'medium';
    } else {
        return 'low';
    }
}

// Get rank badge class
function getRankClass(index) {
    if (index === 0) {
        return 'rk-1';
    } else if (index === 1) {
        return 'rk-2';
    } else if (index === 2) {
        return 'rk-3';
    } else {
        return 'rk-n';
    }
}

// Find task by name
function findTaskByName(taskName) {
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].name === taskName) {
            return tasks[i];
        }
    }
    return null;
}

// Display results
function renderResult(data) {
    document.getElementById('loadingWrap').classList.remove('show');

    // Show timestamp
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'});
    const taskWord = tasks.length === 1 ? 'task' : 'tasks';
    document.getElementById('resultMeta').textContent = tasks.length + ' ' + taskWord + ' · ' + timeString;

    // Show strategy
    const strategyHTML = '<div class="strategy-box"><div class="strategy-lbl">✦ Weekly Strategy</div><div class="strategy-text">' + data.summary + '</div></div>';
    document.getElementById('strategyWrap').innerHTML = strategyHTML;

    // Build priority list
    let prioritiesHTML = '';
    for (let i = 0; i < data.priorities.length; i++) {
        const priority = data.priorities[i];
        const originalTask = findTaskByName(priority.taskName);
        
        const rankClass = getRankClass(i);
        const urgencyClass = getUrgencyClass(priority.urgencyLevel);
        const score = priority.urgencyScore || 50;
        
        // Get deadline info from original task
        let deadlineChip = '';
        if (originalTask !== null) {
            const daysRemaining = daysLeft(originalTask.deadline);
            let deadlineClass = 'deadline';
            let deadlineText = '';
            
            if (daysRemaining < 0) {
                deadlineClass = 'overdue';
                deadlineText = 'Overdue ' + Math.abs(daysRemaining) + 'd';
            } else if (daysRemaining === 0) {
                deadlineClass = 'deadline';
                deadlineText = 'Due today!';
            } else {
                deadlineClass = 'deadline';
                deadlineText = daysRemaining + 'd left';
            }
            
            deadlineChip = '<span class="chip chip-' + deadlineClass + '"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" style="flex-shrink:0"><circle cx="5" cy="5" r="4"/><polyline points="5,2.5 5,5 6.5,6.5"/></svg> ' + deadlineText + '</span>';
        }
        
        // Get type chip
        let typeChip = '';
        if (originalTask !== null && originalTask.type !== '') {
            typeChip = '<span class="chip chip-type">' + originalTask.type + '</span>';
        }
        
        // Get subject chip
        let subjectChip = '';
        if (originalTask !== null && originalTask.subject !== '') {
            subjectChip = '<span class="chip chip-subject">' + originalTask.subject + '</span>';
        }
        
        // Get tip section
        let tipHTML = '';
        if (priority.tip !== '' && priority.tip !== undefined) {
            tipHTML = '<div class="tip-row"><svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" style="flex-shrink:0;margin-top:2px"><path d="M6.5 1.5a4 4 0 0 1 2 7.4V10a .5.5 0 0 1-.5.5h-3A.5.5 0 0 1 4.5 10V8.9a4 4 0 0 1 2-7.4z"/><line x1="4.5" y1="11.5" x2="8.5" y2="11.5"/></svg><span>' + priority.tip + '</span></div>';
        }
        
        // Build priority item HTML
        const priorityDelay = i * 0.07;
        const priorityHTML = '<div class="p-item" style="animation-delay:' + priorityDelay + 's">' +
            '<div class="p-top">' +
            '<div class="rank-badge ' + rankClass + '">' + priority.rank + '</div>' +
            '<div style="flex:1;min-width:0">' +
            '<div class="p-name">' + priority.taskName + '</div>' +
            '<div class="p-chips">' +
            deadlineChip +
            typeChip +
            subjectChip +
            '</div>' +
            '</div>' +
            '</div>' +
            '<div class="urg-row">' +
            '<span class="urg-lbl">' + priority.urgencyLevel + '</span>' +
            '<div class="urg-track"><div class="urg-fill ' + urgencyClass + '" style="width:0%" data-w="' + score + '%"></div></div>' +
            '<span class="urg-score">' + score + '</span>' +
            '</div>' +
            '<div class="reason-box">' +
            '<div class="reason-head">AI Reasoning</div>' +
            '<div class="reason-text">' + priority.reason + '</div>' +
            tipHTML +
            '</div>' +
            '</div>';
        
        prioritiesHTML = prioritiesHTML + priorityHTML;
    }
    
    document.getElementById('priorityList').innerHTML = prioritiesHTML;
    document.getElementById('resultBody').classList.add('show');
    
    // Animate progress bars
    setTimeout(function() {
        const bars = document.querySelectorAll('.urg-fill[data-w]');
        for (let i = 0; i < bars.length; i++) {
            const width = bars[i].getAttribute('data-w');
            bars[i].style.width = width;
        }
    }, 10);
}