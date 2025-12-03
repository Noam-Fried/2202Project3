

//assignment class
class Assignment {
  #grade; //true private

  constructor(assignmentName) {
    this.assignmentName = assignmentName;
    //will be changed by student methods
    this.status = "not assigned";
    this.#grade = null;
  }

  setGrade(grade) {
    this.#grade = grade;
    //updates to be pass or fail
    if (grade > 50) {
        this.status = "passed"; 
    } else {
      this.status = "failed"; 
    }
  }

  //getter since its private
  getGrade() {
    return this.#grade;
  }
}



//observer class (for when status is changed)
class Observer {
  notify(studentName, assignmentName, status) {
    let message;

    //case switch for each option
    switch (status) {
      case "released":
        message = `${studentName}, ${assignmentName} has been released.`;
        break;
      case "working":
        message = `${studentName} is working on ${assignmentName}.`;
        break;
      case "submitted":
        message = `${studentName} has submitted ${assignmentName}.`;
        break;
      case "passed":
        message = `${studentName} has passed ${assignmentName}`;
        break;
      case "failed":
        message = `${studentName} has failed ${assignmentName}`;
        break;
      case "final reminder":
        message = `${studentName}, ${assignmentName} final reminder.`;
        break;
      default:
        message = `${studentName}, ${assignmentName} status updated to ${status}.`;
    }

    console.log(`Observer → ${message}`);
  }
}





//student class
class Student {
  constructor(fullName, email, observer) {
    this.fullName = fullName;
    this.email = email;
    this.assignmentStatuses = []; //holds array of assignment objects
    this.overallGrade = null;

    this.observer = observer;

    //timers 
    this._workTimers = new Map(); 
    this._gradingTimers = new Map(); 
  }

  setFullName(name) {
    this.fullName = name;
  }

  setEmail(email) {
    this.email = email;
  }


  //this finds an assignment by nanme (runs though all assignments)
  _findAssignment(assignmentName) {
    return this.assignmentStatuses.find(
      (a) => a.assignmentName === assignmentName
    );
  }

  
  //if assignment doesn't exsist, this creates it
  _getOrCreateAssignment(assignmentName) {
    let assignment = this._findAssignment(assignmentName);
    if (!assignment) {
      assignment = new Assignment(assignmentName);
      this.assignmentStatuses.push(assignment);
    }
    return assignment;
  }


  //notifies user of change
  _notify(assignment) {
    if (this.observer) {
      this.observer.notify(
        this.fullName,
        assignment.assignmentName,
        assignment.status
      );
    }
  }


  //updates assignment (if not found it creates, if exist it sets grade)
  updateAssignmentStatus(assignmentName, grade) {
    let assignment = this._findAssignment(assignmentName);

    if (!assignment) {
      assignment = new Assignment(assignmentName);
      assignment.status = "released";
      this.assignmentStatuses.push(assignment);
      this._notify(assignment);
    } else if (typeof grade === "number") {
      assignment.setGrade(grade);
      this._notify(assignment);
      //this updates overall grade
      this.getGrade();
    }
  }


  //gets assignment status (pass, fail, or not assigned)
  getAssignmentStatus(assignmentName) {
    const assignment = this._findAssignment(assignmentName);

    if (!assignment) {
      return "Hasn't been assigned";
    }

    const grade = assignment.getGrade();
    if (grade == null) {
      return assignment.status; //retuns status if no grade yet
    }

    return grade > 50 ? "Pass" : "Fail";
  }


  //get avg of assigments and gets grade
  getGrade() {
    const gradedAssignments = this.assignmentStatuses.filter(
      (a) => a.getGrade() != null
    );

    if (gradedAssignments.length === 0) {
      this.overallGrade = null;
      return null;
    }

    const total = gradedAssignments.reduce(
      (sum, a) => sum + a.getGrade(),
      0
    );
    const avg = total / gradedAssignments.length;
    this.overallGrade = avg;
    return avg;
  }


  //sets status to working, asynchronous for submittion
  startWorking(assignmentName) {
    const assignment = this._getOrCreateAssignment(assignmentName);
    assignment.status = "working";
    this._notify(assignment);

    //clears work timer
    if (this._workTimers.has(assignmentName)) {
      clearTimeout(this._workTimers.get(assignmentName));
      this._workTimers.delete(assignmentName);
    }

    const timerId = setTimeout(() => {
      this.submitAssignment(assignmentName);
      this._workTimers.delete(assignmentName);
    }, 500);

    this._workTimers.set(assignmentName, timerId);
  }


  //submits assignment and then waits before grading
  submitAssignment(assignmentName) {
    const assignment = this._getOrCreateAssignment(assignmentName);

    //prevents regrading
    if (
      assignment.status === "submitted" ||
      assignment.status === "passed" ||
      assignment.status === "failed"
    ) {
      return;
    }

    //cancels any work timers still going
    if (this._workTimers.has(assignmentName)) {
      clearTimeout(this._workTimers.get(assignmentName));
      this._workTimers.delete(assignmentName);
    }

    assignment.status = "submitted";
    this._notify(assignment);

    //clears grading timer
    if (this._gradingTimers.has(assignmentName)) {
      clearTimeout(this._gradingTimers.get(assignmentName));
      this._gradingTimers.delete(assignmentName);
    }

    //grading
    const gradeTimer = setTimeout(() => {
      const grade = Math.floor(Math.random() * 101); //random grade
      assignment.setGrade(grade);
      this._notify(assignment);
      this.getGrade(); 
      this._gradingTimers.delete(assignmentName);
    }, 500);

    this._gradingTimers.set(assignmentName, gradeTimer);
  }



    //reminder for assingments
  receiveReminder(assignmentName) {
    const assignment = this._getOrCreateAssignment(assignmentName);

    //skips this if assignment is completed
    if (
      assignment.status === "submitted" ||
      assignment.status === "passed" ||
      assignment.status === "failed"
    ) {
      return;
    }

    assignment.status = "final reminder";
    this._notify(assignment);

    //final reminder forces submittion 
    this.submitAssignment(assignmentName);
  }
}






//class list class
class ClassList {
  constructor(observer) {
    this.students = [];
    this.observer = observer;
  }

  //this method adds a student
  addStudent(student) {
    this.students.push(student);
    console.log(`${student.fullName} has been added to the classlist.`);
  }

  //removes student
  removeStudent(studentOrName) {
    const name =
      typeof studentOrName === "string"
        ? studentOrName
        : studentOrName.fullName;

    const index = this.students.findIndex((s) => s.fullName === name);
    if (index !== -1) {
      this.students.splice(index, 1);
    }
  }

  //findstudent 
  findStudentByName(name) {
    return this.students.find((s) => s.fullName === name) || null;
  }

 

  //for completed status it returns one of the following 
  _isCompletedStatus(status) {
    return (
      status === "submitted" ||
      status === "passed" ||
      status === "failed"
    );
  }


  //this finds outstanding assignments
  findOutstandingAssignments(assignmentName) {
    const result = [];

    //will retuns a list of students who haven't submitted specific assignment
    if (assignmentName) { 
      for (const student of this.students) {
        const assignment = student._findAssignment(assignmentName);
        if (!assignment) { //no object means not submitted
          result.push(student.fullName);
        } else if (!this._isCompletedStatus(assignment.status)) {
          result.push(student.fullName);
        }
      }
    } else {
      for (const student of this.students) {
        const hasOutstanding = student.assignmentStatuses.some(
          (a) =>
            a.status === "released" &&
            !this._isCompletedStatus(a.status)
        );
        if (hasOutstanding) {
          result.push(student.fullName);
        }
      }
    }

    return result;
  }

 

  //releases student assignment in parallel (uses promise.all)
  releaseAssignmentsParallel(assignmentNames) {
    const tasks = assignmentNames.map((name) => {
      return new Promise((resolve) => {
        //releases asynchronously (setTimeout 0) to simulate parallel work
        setTimeout(() => {
          this.students.forEach((student) => {
            student.updateAssignmentStatus(name);
          });
          resolve();
        }, 0);
      });
    });

    return Promise.all(tasks);
  }


  //send reminders to students who haven't submitted
  sendReminder(assignmentName) {
    this.students.forEach((student) => {
      student.receiveReminder(assignmentName);
    });
  }
}




 // === Example Usage ===
const observer = new Observer();
const classList = new ClassList(observer);

const s1 = new Student("Alice Smith", "alice@example.com", observer);
const s2 = new Student("Bob Jones", "bob@example.com", observer);

classList.addStudent(s1);
classList.addStudent(s2);

//an example of calling startWorking and sending reminders
//timing could vary in other tests!
classList.releaseAssignmentsParallel(["A1", "A2"]).then(() => {
  s1.startWorking("A1");
  s2.startWorking("A2");

  setTimeout(() => classList.sendReminder("A1"), 200);
});