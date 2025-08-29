# Bug Hunting Challenge - Answers

1. **Bug Overview**: List the bugs you found and fixed. For each bug, briefly describe:
----------------------------------------------
   - What was the issue? e is not defined
   - How did you identify it? in the browser console log
   - How did you fix it? pass the event via arrow function
----------------------------------------------
   - What was the issue? type error for onAdd callback function
   - How did you identify it? vscode error message
   - How did you fix it? created a TodoFormProps type
----------------------------------------------
   - What was the issue? fix state in handleSubmit in form
   - How did you identify it? vscode throwing error in form props, expecting a non-null value
   - How did you fix it? set initial state to empty string
----------------------------------------------
   - What was the issue? handleSubmit does not need a parameter
   - How did you identify it? vscode showing error: 'e' is declared but its value is never read
   - How did you fix it? remove the unnecessary parameter as it's not needed
----------------------------------------------
   - What was the issue? incorrect initial state for 'todos'
   - How did you identify it? browser console error: Cannot read properties of null (reading 'map')
   - How did you fix it? create a type & set the initial state to an empty array instead of 'null'
----------------------------------------------
   - What was the issue? active should be a string not var
   - How did you identify it? browser console throwing error
   - How did you fix it? set the var to a string
----------------------------------------------
   - What was the issue? fix classNames in filter buttons: className error in todo filter buttons
   - How did you identify it? vscode evaluates to boolean not string, shows error
   - How did you fix it? use a ternary so it evaluates to a string & also fix other classes with incorrect string names
----------------------------------------------
   - What was the issue? missing types for TodoFilter and handleFilterChange
   - How did you identify it? vscode showing error: Parameter 'newFilter' implicitly has an 'any' type
   - How did you fix it? created 2 types and set the types to the functions
----------------------------------------------
   - What was the issue? onClearCompleted handler not called correctly
   - How did you identify it? vscode showing type issue, but it's not a type issue
   - How did you fix it? pass the function via arrow function
----------------------------------------------
   - What was the issue? clicking on filters throws error
   - How did you identify it? browser console error: Uncaught TypeError: onFilter is not a function
   - How did you fix it? onFilter prop not being passed into TodoFilter
----------------------------------------------
   - What was the issue? stop page from reloading on submit
   - How did you identify it? page reloads & clears all events prematurely
   - How did you fix it? add prevent default event handling
----------------------------------------------
   - What was the issue? browser console error: Uncaught TypeError: onAdd is not a function
   - How did you identify it? when adding a ToDo you get an error
   - How did you fix it? onAdd prop not being passed into TodoForm
----------------------------------------------
   - What was the issue? mutating state directly for 'todos'
   - How did you identify it? because nothing happens when I click Add Todo (whereas the state should update)
   - How did you fix it? called the state correctly & removed the push function
----------------------------------------------
   - What was the issue? deleteTodo function missing parameter
   - How did you identify it? vscode & browser throwing error about missing ID
   - How did you fix it? add required ID parameter to deleteTodo function
----------------------------------------------
   - What was the issue? onDelete function called incorrectly
   - How did you identify it? browser console throws error on Add Todo
   - How did you fix it? added the arrow function to pass the arguments
----------------------------------------------
   - What was the issue? TodoList missing types
   - How did you identify it? vscode showing errors
   - How did you fix it? add missing types for TodoList
----------------------------------------------
   - What was the issue? fix typo in TodoList
   - How did you identify it? vscode showing error
   - How did you fix it? fixed typo with completed (before was complete)
----------------------------------------------
   - What was the issue? cant select checkbox in todo list
   - How did you identify it? clicking on the checkbox input does nothing
   - How did you fix it? onToggle passes the whole object whereas is just needs the ID
----------------------------------------------
   - What was the issue? missing key in TodoList
   - How did you identify it? browser console throwing error: Each child in a list should have a unique 'key' prop
   - How did you fix it? added the key in the todos array map
----------------------------------------------
   - What was the issue? cant clear a todo
   - How did you identify it? clear todo not working on click in browser
   - How did you fix it? noticed the onClearCompleted function not being called correctly, so I reverted this
----------------------------------------------
   - What was the issue? button state style incorrect on filter toggle
   - How did you identify it? the classnames were not set properly
   - How did you fix it? fixed the ternary so that it returned the 'active' state
----------------------------------------------
   - What was the issue? ID type missing in parameter for toggleTodo & deleteTodo
   - How did you identify it? vscode showing error
   - How did you fix it? set the correct type per the ID type in Todo
----------------------------------------------
   - What was the issue? filter state default value is empty on init
   - How did you identify it? its poor practice to leave an empty state (i.e. empty brackets), it should always be set initially
   - How did you fix it? added a Filter type with 3 possible default values
----------------------------------------------
   - What was the issue? 2 functions were still directly mutating the todo state object
   - How did you identify it? where I can see the setTodos() it should be referencing the prior objects in the state before writing to it
   - How did you fix it? by using map with spread operator
----------------------------------------------
   - What was the issue? can add an empty Todo
   - How did you identify it? playing with the Todo functionality in the browser, didn't look right
   - How did you fix it? added a rule to make sure you can't add an empty Todo, you have to type in text first
----------------------------------------------

2. **Technical Approach**: What debugging tools and techniques did you use to identify and fix the bugs?
a) vscode error highlighting
b) browser console logs
c) React DevTools
d) spider sense: when something looks like its working but it's not, and no errors are shown

3. **Code Improvements**: Beyond fixing bugs, did you make any improvements to the code organization or structure? If so, what and why?
a) this is a small app with not much shared functions across the App, so I didn't add any global helpers
b) I created a reusable button component to handle functionality, type control, consistent styling, and atomic design

4. **Future Prevention**: How would you prevent similar bugs in future development? Consider both coding practices and testing strategies.
----------------------------------------------
a) review PR process as it looks like many bugs made it to Production
b) make sure a component, integration, and E2E tests exist for all parts of the App
c) install an E2E library like Playwright, I intentionally left out for this app as later test 'playwright-challenge' uses Playwright
d) check that Types have been set for submitted work, a lot of Types missing
e) build things incrementally not all at once, a lot of issues exist in many files
f) add a visual regression library (like Chromatic)

5. **Learning**: What was the most challenging or interesting aspect of this bug-hunting exercise?
a) fixing all the Type issues was challenging, so many of them
b) a lot of prop callbacks were not set, so lot's of component digging
c) creating all the Component & Integration test scenarios was fun